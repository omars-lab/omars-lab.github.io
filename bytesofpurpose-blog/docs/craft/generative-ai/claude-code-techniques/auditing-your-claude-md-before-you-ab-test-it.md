---
title: 'Auditing Your CLAUDE.md Before You A/B Test It'
description: 'Claude Code can audit your CLAUDE.md for dated lines. An A/B test shows which lines change what Claude does. What each one catches, and when to use it.'
slug: /generative-ai/claude-code-techniques/auditing-your-claude-md-before-you-ab-test-it
kind: technique
usefulness: 3 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 15.9
authors: [oeid]
tags: [claude-code, ai, productivity, evals, claude-md]
draft: true
image: /img/claude-code/auditing-your-claude-md-before-you-ab-test-it.png
questions:
  - What does /doctor prompt-audit do in Claude Code?
  - Should I audit my CLAUDE.md or A/B test it?
  - How do I clean up my CLAUDE.md after a new Claude model comes out?
---

## Two ways to check the same file

If you only add lines to your `CLAUDE.md` and never remove any, this page is for you.

I built a skill that A/B tests each line: run the same tasks with the line and without it, and see
if Claude does anything different. Claude Code also has a check of its own, `/doctor prompt-audit`.
I read [the guide Anthropic published for it](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/prompt-audit.md)
to see how the two compare.

They answer different questions:

- **The prompt audit reads.** Does this line still fit the model, the repo and your other files?
- **The A/B test runs.** Does this line change what Claude does?

So use them in that order. Audit first, to find the lines worth a look. Then A/B test the ones you
aren't sure about.

![Audit your CLAUDE.md, then A/B test it. The audit reads: it finds a rule that names a deleted script, and two files that disagree. The A/B test runs: a test passes with a rule and without it, so the rule is a cut to propose. The example is made up.](/img/claude-code/auditing-your-claude-md-before-you-ab-test-it.png)

I haven't run the audit on my own files yet. This page compares how the two work, not their results.

## How the prompt audit works

Claude reads your instruction files and checks them against a written list of patterns. Three kinds
matter most for a `CLAUDE.md`:

- **Lines written for older models.** For example, "CRITICAL: You MUST use this tool". The guide says
  current models over-apply that kind of shouting.
- **Facts that went stale.** A path or a command that is no longer in the repo.
- **Files that disagree.** Your `CLAUDE.md` says one thing and a skill says the opposite.

You get a report and a proposed diff. Each finding has the line, the pattern it matches, the reason
and how confident the audit is. Nothing changes until you ask.

Three things in the guide are worth knowing:

- **Its goal isn't a shorter file.** It looks for lines that no longer fit, and it can suggest adding
  text. It also has a long list of what to leave alone, such as context only you know.
- **It doesn't measure anything.** The guide tells a report with findings to say: "This audit did not run your code or
  prompts, so it has not measured what any change does on your project."
- **It tells you to test next.** The last step says "every change is a hypothesis, not a
  conclusion". It also says: "Asking the model whether it needs an instruction is not a measurement."

### Plain `/doctor` is a different check

`/doctor` on its own is a checkup of your whole setup. One part of it proposes trims to a checked-in
`CLAUDE.md`: it cuts what Claude can work out from the code, like folder layouts and dependency
lists, and keeps pitfalls and reasons. Adding `prompt-audit` runs the audit instead of the checkup.

## How the A/B test works

My skill is part of a free plugin, [trim-manager](https://github.com/omars-lab/claude-code-plugins/tree/main/plugins/trim-manager):

1. **Write tests** from your own past corrections, or from the "added after X went wrong" note under a
   rule.
2. **Run every test** with the file and with no file, using `claude -p`.
3. **Keep the tests that fail without the file.** The rest can't tell you anything about it.
4. **Cut the file part by part** and rerun the tests that guard each part.
5. **Read the proposed diff.** Nothing is applied for you.

When I ran this on my 492-line `CLAUDE.md`, **only 8 of 37 tests failed every time without the file**.
2 more failed some of the time. In the other 27, Claude did the right thing either way. That was 2
runs each way, on one mid-level model. It didn't compare an old model with a new one. The full story is in
[Testing Which Rules Claude Actually Follows](/craft/generative-ai/claude-code-techniques/testing-which-rules-claude-actually-follows).

## Side by side

| | Prompt audit | A/B test (trim-manager) |
|---|---|---|
| **Question** | Does this line still fit? | Does this line change what Claude does? |
| **How** | Reads your files against a list of known patterns | Runs the same tests with and without the line |
| **You provide** | Nothing | Tests, or past sessions to build them from |
| **You get** | Findings with reasons, and a proposed diff | A score per part, and a proposed diff |
| **Catches** | Stale paths, files that disagree, dated wording, old API settings | Good-looking lines that change nothing, and lines that make things worse |
| **Misses** | Whether a change helps on your work | Why a line is out of date, and anything you have no test for |
| **Covers** | `CLAUDE.md`, rules, skills, commands, subagents, output styles, and code that calls the Claude API | `CLAUDE.md`, skills and hooks |
| **Cost** | One Claude session. I haven't measured it | Many runs. My file took about **$23** |
| **Main risk** | A good reason on paper that doesn't hold for you | Noise. At 2 runs a test, one flip moves that test's score by half |

## What only the audit catches

**A dead path.** If a rule names a script you deleted, a test might fail, but it won't say why. The
audit looks for the file, if the path is inside your repo, and tells you it's gone.

**Two files that disagree.** An A/B test only shows a clash if you wrote a test that hits it. The
audit reads the files together and quotes both lines.

**Old API settings.** If your code calls the Claude API, the audit also checks the request: settings
that newer models reject, or workarounds that a newer feature replaced. trim-manager doesn't look at
that at all.

You don't need an A/B test for the first two. The guide says to check those against the repo: look
for the path, read both files.

## What only a test catches

**A sensible line that does nothing.** The audit does ask "could the model already know this?", but it
answers by reading. A rule can look sensible and still change nothing. For most of my tests, Claude
did the right thing without the file.

**A line that makes things worse.** In one of my tests, Claude got it right with no file and wrong
with my file, both times. Taking out one rule fixed it. That is one test and 2 runs, so it's a hint,
not proof.

**A line that looks like clutter and isn't.** The guide lists history as a pattern to drop: "State the
current rule; drop the archaeology." It also says to keep the reasons behind a rule. In my file, one
"added after" note turned out to carry its rule. With the note cut and the rule kept, the test failed
both times. The note said the rule in plainer words. That is one note and 2 runs. So before you drop a story, test it.

## Which one to use when

```mermaid
flowchart TD
  A["Run /doctor prompt-audit"] --> B{What kind of finding?}
  B -- "Stale path, or files disagree" --> C[Check the repo, then fix it]
  B -- "Dated or doubtful line" --> D[A/B test it]
  D -- "Its tests still pass without it" --> E[Propose the cut]
  D -- "Its tests fail without it" --> F[Keep it, or reword and retest]
```

- **A new model came out:** run the audit. The guide itself says to audit again at every model
  release. Then rerun your tests on the new model.
- **You renamed or deleted things in the repo:** run the audit.
- **You aren't sure a rule does anything:** A/B test it.
- **You want to shorten a rule that works:** A/B test the short version against the current one and
  against no rule.
- **You want to know if a hook works:** test it. The published guide tells the audit not to read your
  settings files, and that's where hooks are set up.
- **You have no tests yet:** start with the audit. It needs nothing from you up front.

## How to run each

**The audit.** You need Claude Code 2.1.283 or later:

```text
/doctor prompt-audit
/doctor prompt-audit .claude/skills/deploy
```

The first covers your project's files and the ones in `~/.claude/`. The second checks one folder.
From 2.1.354 it checks saved memories too. For code that calls the Claude API, there is also
`/claude-api prompt-audit`.

**The A/B test.** Install the plugin from inside Claude Code:

```text
/plugin marketplace add omars-lab/claude-code-plugins
/plugin install trim-manager@omars-lab
```

Then pick one:

| Skill | Use it to |
|---|---|
| `/trim-manager:trim-claude-md` | Trim a `CLAUDE.md` |
| `/trim-manager:trim-skill` | Trim a skill |
| `/trim-manager:ab-test-instructions` | Compare two versions of any instructions |
| `/trim-manager:ab-test-hooks` | Test a hook |

Ask for the cost estimate first, and set a budget.

**Anthropic has testing tools too.** For a skill, their `skill-creator` plugin compares runs with and
without it, or two versions of it. For a plugin, `claude plugin eval` compares runs with and without
the plugin. trim-manager tests one file part by part, and it also works on a `CLAUDE.md`.

## Limits of both

- **The audit's list is general.** It knows what tends to go wrong with Claude models. It doesn't know
  your work.
- **The guide can change.** I read the version from December 4, 2026. The copy inside your Claude Code
  may be newer or older.
- **My tests were small.** The audit's guide asks for more than I did: 20 to 30 real tasks at full
  length, and a check of how much the score moves by itself. My skill now asks for 5 runs a test
  before it calls a change proven, because results from 2 or 3 runs didn't always hold up.
- **A test only covers what you wrote a test for.** An untested line isn't a useless line. Keep it, or
  write the test.

## Related

- [Testing Which Rules Claude Actually Follows](/craft/generative-ai/claude-code-techniques/testing-which-rules-claude-actually-follows):
  how to build the A/B test by hand, and what I found.
- [Audit your instruction files](https://code.claude.com/docs/en/memory#audit-your-instruction-files):
  the Claude Code docs on `/doctor prompt-audit`.
- [Evaluate and iterate on a skill](https://code.claude.com/docs/en/skills#evaluate-and-iterate-on-a-skill):
  the docs on testing a skill with and without it.
- [Claude Code Techniques](/craft/generative-ai/claude-code-techniques): the other pages in this set.
