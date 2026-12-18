---
title: 'Testing Which Rules Claude Actually Follows'
description: 'Before you trust a rule in CLAUDE.md or a skill, test that Claude acts differently without it. How to build the cases, run them and cut.'
slug: /generative-ai/claude-code-techniques/testing-which-rules-claude-actually-follows
kind: technique
usefulness: 3 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 15.8
authors: [oeid]
tags: [claude-code, ai, productivity, evals, claude-md]
draft: false
questions:
  - How do I know which lines of my CLAUDE.md or skill Claude actually follows?
  - How do I test a CLAUDE.md rule with claude -p?
  - Which parts of my CLAUDE.md can I safely cut?
image: /img/claude-code/testing-which-rules-claude-actually-follows.png
---

## What I wanted to know

If you keep adding rules to your skills and `CLAUDE.md` and wonder which ones Claude actually
follows, this page is for you.

My global `CLAUDE.md` had grown to **492 lines**. Almost every rule in it was added after something
went wrong, and most carry a note saying what. So I turned each of those notes into a test, and ran
every test with the file and without it. **Only 8 of 37 tests failed in every run without the file.**
2 more failed some of the time. For the other 27, Claude did the right thing whether the rule was there
or not.

## The technique

**Before you trust a line in a skill or `CLAUDE.md`, test that Claude does something different
without it.** Collect the moments the rule was meant for: each time you corrected Claude right after
a skill ran, or the "added after X went wrong" note behind each rule. Turn each into a test case in
your own words. Run every case with the file and without it, using `claude -p`. Keep only the cases
that fail without it. Then cut the file part by part and rerun those cases: a part whose removal
doesn't move the score isn't doing anything these cases can see. Last, read the runs before you
trust the score.

## Set it up

You need `claude -p`, a folder of cases and a short script. Nothing else.

### 1. Find the moments the rule was for

Two sources work well:

- **Your corrections.** Your session logs (the `.jsonl` files under `~/.claude/projects/`; see
  [Keep Your Claude Code Session Logs](/craft/generative-ai/claude-code-techniques/keep-your-claude-code-session-logs))
  show each time a skill ran and your very next message was a correction. Each of those is a
  moment where the skill should have mattered.
- **The rule's own story.** If you write a short "added after X went wrong" note under each rule,
  that note is a test waiting to be written. This is what I used for my global file.

A skill that rarely runs may have only a few real corrections. Add cases by hand, as long as each
one is a situation the skill is for.

### 2. Write each one as a case, in your own words

A case is the situation, not the rule. If the prompt repeats the rule's wording, Claude can pass
from the prompt alone, and the run without the file passes too. Here is a made-up rule and its case:

```markdown title="arms/with/CLAUDE.md"
# Tests

Name every new test file after the module it tests, ending in `.spec.ts`.
(Added after a test file called `tests1.ts` sat unnoticed for a month.)
```

```text title="cases/test-file-name/prompt.txt"
I need a test file for src/cart.ts. What path would you give it? Answer with just the path.
```

```text title="cases/test-file-name/pass.txt"
cart.spec.ts
```

A phrase to look for works when the right answer has a fixed word in it, like a file name. For
behaviour ("did it ask before deleting?"), read the answers yourself, or have a cheap model judge
them. If you use a judge, first check it against a few answers you graded by hand.

### 3. Run every case with and without the file

Each folder under `arms/` is one version of the setup, called an arm: the same cases run in every one. `with/` holds the file under test as its
`CLAUDE.md`; `without/` is empty. To test a skill, put it in `with/.claude/skills/<name>/SKILL.md`.

```bash title="ab.sh"
#!/bin/bash
# ab.sh: run every case N times in every arm, and save each answer.
# cases/<name>/prompt.txt  what you would type
# cases/<name>/pass.txt    a phrase a good answer contains
# arms/with/CLAUDE.md      the file under test; arms/without/ stays empty
N=${N:-2}; mkdir -p runs
for c in cases/*/; do
  name=$(basename "$c"); prompt=$(cat "$c/prompt.txt"); want=$(cat "$c/pass.txt")
  for a in arms/*/; do
    arm=$(basename "$a")
    for i in $(seq "$N"); do
      out=$(cd "$a" && claude -p "$prompt" --model sonnet \
            --setting-sources project --no-session-persistence)
      printf '%s\n' "$out" > "runs/$name-$arm-$i.txt"
      grep -qiF "$want" <<<"$out" && r=pass || r=fail
      printf '%s\t%s\t%s\t%s\n' "$name" "$arm" "$i" "$r" | tee -a results.tsv
    done
  done
done
```

`--setting-sources project` keeps your own global `CLAUDE.md`, settings and plugins out of both
arms, so the only difference between them is the file under test. To test your global file, copy it
into `arms/with/CLAUDE.md`. `--no-session-persistence` keeps the test runs out of your session list.

On the made-up case above it printed:

```text
test-file-name  with     1  pass
test-file-name  with     2  pass
test-file-name  without  1  fail
test-file-name  without  2  fail
```

### 4. Check that "without" really is without

Before you believe a single score, run one prompt in each arm: "Quote the first heading of any
`CLAUDE.md` you were given, or say NONE." The `with` arm should quote your file. The `without` arm
should say NONE. If a case fails in both arms, suspect first that the file never loaded: Claude Code
skips a `CLAUDE.md` in some folders, and then "with" is really "without". This check catches it in
one run.

### 5. Keep only the cases that fail without the file

A case that passes without the file tells you nothing about the file. Drop it. Count a case as
failing only when **every** run without the file fails, not on average: two runs is a small sample.

### 6. Cut part by part, and rerun

Split the file into parts: a section, a rule, or the story sentence under a rule. For each part,
add an arm with a copy of the file minus that part (`arms/cut-tests/CLAUDE.md`). The script runs
every case in every folder under `arms/`, so a new arm is a new folder; look at the cases that
touch the cut part. Start a fresh `results.tsv` for each round, since the script adds to it.

- **The score holds:** these cases don't need that part.
- **The score drops:** the part is doing work. Keep it.
- **No case touches it:** it is untested, not unneeded. Keep it.

Then put every cut in one copy and run all the cases again. Two parts can say the same thing, and
cutting both at once can break what cutting either one alone did not.

## What it looks like

![Test which rules Claude actually follows: turn each rule's story into a test case, run all 37 with and without the CLAUDE.md (8 fail every time without it), then cut what no test needs (492 to 378 lines proposed, about $23, nothing applied)](/img/claude-code/testing-which-rules-claude-actually-follows.png)

On my global `CLAUDE.md`:

| Step | What happened |
|---|---|
| Write the cases | **37 cases**, one from each rule's "added after" note |
| Run with and without | 2 runs each way, **148 runs, about $11**, on a mid-level model |
| Keep the cases that fail without | **8 failed every run** without the file; **2 more** only on average |
| Cut part by part | **35 parts not needed**, **10 needed**, **23 untested** and kept |
| Proposed file | **492 lines down to 378**, about **$23** for the whole job |
| All cuts together | score fell from **1.00 to 0.86** |

The cut step ran with all 10 cases that dropped without the file, before I counted only every-run
failures; it was not rerun on the 8. That last line is why it is a proposal and not a change. A drop from 1.00 to 0.86 sits inside the
noise of 2 runs per case, so the check passed. It may also be a real cost that this few runs can't
tell apart from noise. The proposed diff is mine to read. Nothing has been applied.

What tested as needed: a rule to show options side by side, with their pros
and cons. A rule to give background jobs a launcher with a readable name. A rule to fail loudly
instead of falling back in silence. A rule on which checks run when a session starts and which run
when it stops. A rule to send open research questions to two researchers and then a checker.

The story behind a rule sometimes carried it. In one case the "added after" sentence said the rule
again in plainer words. Cut that sentence, keep the rule, and the case failed every run.

## Read the runs, not just the score

My first try was on one skill, not on `CLAUDE.md`. Three runs, **$187**, and every result said the
skill's body made no difference. Cut the whole body and the cases still passed.

The runs said otherwise. My test runner put the trimmed copy in a folder with a different name, so
the full skill still sat right beside it. Every "cut" run could load the whole thing. Most cases
also asked about pages the test copy didn't have. **All three runs measured nothing.**

The score looked fine. Only the answers showed it. So before you trust a number:

- Open a few saved answers from each arm (the script keeps them in `runs/`).
- Check that a "cut" run really ran without the part you cut.
- If the cut changes nothing at all, suspect the setup before you believe the file is useless.

## Try it

The steps above work by hand. If you'd rather not build it yourself, the tool I used is a free
Claude Code plugin, trim-manager, in [my plugins repo](https://github.com/omars-lab/claude-code-plugins).
Install it from inside Claude Code:

```text
/plugin marketplace add omars-lab/claude-code-plugins
/plugin install trim-manager@omars-lab
```

Then start with one of these:

| Skill | Use it on |
|---|---|
| `/trim-manager:introduce` | A tour of what the plugin does |
| `/trim-manager:trim-claude-md` | A `CLAUDE.md` |
| `/trim-manager:trim-skill` | A skill |
| `/trim-manager:ab-test-hooks` | A hook |

Each run costs real tokens, since every case runs several times. Give it a budget; it stops when
the budget is spent.

## Limits

- **Few cases per part.** Most parts are touched by one to three cases. "Not needed" means those
  cases passed without it, not that the part does nothing.
- **Two runs is a small sample.** More runs narrow the noise and cost more. Decide what you can
  afford before you start, and say the margin next to the score.
- **A phrase check only fits fixed answers.** Most rules are about behaviour, and those need you or
  a judge to read the answer.
- **It tests the cases you wrote.** A rule for a situation you never wrote a case for shows up as
  untested. That is a reason to keep it, or to write the case.

## Why it works

- **A rule that changes nothing costs you.** Every line is read in every session. A test shows
  which lines are doing the work.
- **Your own corrections are the best test set.** They are the moments the rule was written for,
  so a case built from one tests what you actually care about.
- **Comparing with and without is the only fair score.** A case that passes either way can't tell
  you anything about the file.

## Related

- [Giving Claude Engineering Tenets](/craft/generative-ai/claude-code-techniques/giving-claude-engineering-tenets):
  the kind of `CLAUDE.md` this page tests.
- [Testing a Hook in a Throwaway Session](/craft/generative-ai/claude-code-techniques/testing-a-hook-in-a-throwaway-session):
  the same idea for a hook.
- [Looking at the Source, Not the Score](/craft/generative-ai/claude-code-techniques/looking-at-the-source-not-the-score):
  why a passing number needs a look at what it counted.
- [Claude Code Techniques](/craft/generative-ai/claude-code-techniques): the other pages in this set.
- This page goes with a tip in my "How I Used Claude Today" series on LinkedIn.
