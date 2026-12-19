---
title: 'One Cue for Each Thing Claude Writes'
description: 'A cheat sheet of short cues, one per kind of writing, each kept in its own skill. Which cues I measured, and which I am still testing.'
slug: /generative-ai/claude-code-techniques/one-cue-for-each-thing-claude-writes
kind: reference
usefulness: 4 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 15.1
authors: [oeid]
tags: [claude-code, ai, productivity, writing, skills]
draft: true
questions:
  - Is there one word that makes Claude write shorter replies?
  - Does telling Claude to "text me" work better than "be concise"?
  - Where should a writing cue live in Claude Code, an output style or a skill?
image: /img/claude-code/one-cue-for-each-thing-claude-writes.png
---

## The word I was hunting for

In one session, Claude writes a reply to me, a commit, a pull request and a LinkedIn post. I kept
looking for the one word that would make all of it shorter and easier to read. My bet was "text me".

So I tested it. On **3 Claude models**, with **30 replies per cue**, "text me" did no better than
"be concise". One cue stood apart: "One line." put the answer in the first sentence **29 times out
of 30**.

That changed the question. There is no one word. Each kind of writing has its own reader, so each
gets its own short cue.

## The idea

Give each kind of writing a cue of two to six words that names its reader or its shape. Put the cue
in the skill for that kind of writing, not in one style for the whole session.

Why the skill? Claude Code's own docs say an
[output style](https://code.claude.com/docs/en/output-styles) "sets Claude's role, tone, and
response format for every response in a session". Their table points to a skill for "instructions
for one kind of task". Subagents also run their own system prompt, so a style does not change how
they respond. A commit and a LinkedIn post need different voices, and a skill loads only for its
own task.

The one exception is chat. The chat is the session, so a session-wide rule fits it.

## The cheat sheet

**Tested** means an experiment measured the cue. **Testing** means it is not measured yet. I will
move rows up as each experiment lands.

| # | Kind of writing | Cue | What the cue asks for | Status |
|---|---|---|---|---|
| 1 | Reply to a comment on a page | "One line." | The answer first: what changed and where. Nothing the reader didn't ask about. | **Tested** |
| 2 | Chat and ideas | "Be concise." | One idea per short paragraph, point first, at most one question back. | **Tested** |
| 3 | A question left on a page | "Like a text: question first." | One or two short sentences, the question first, my pick folded in. | Testing |
| 4 | A question with options | "Exec summary: pick first." | The pick in one line, then what each option buys, costs and commits you to. | Testing |
| 5 | LinkedIn post | "Tip first, in terms of you." | Who it's for, the tip, the impact with a real number, then the link. | Testing |
| 6 | Blog page | "Five-minute read, bold numbers." | Plain words, one idea per sentence, the key numbers in bold. | Testing |
| 7 | Diagram | "Number the arrows." | Top to bottom, a number on each step, one sentence per number in the same order. | Testing |
| 8 | README | "Bold lead-ins, one diagram." | A problem paragraph, one bold lead-in per idea, one numbered diagram. | Testing |
| 9 | Pull request | "Why, what changed, where to look." | The problem as the user saw it, what changed, how it was checked. | Testing |
| 10 | Commit message | "Type, scope, plain sentence." | `feat(scope):` then one plain sentence, 72 characters at most; the body says why. | Testing |
| 11 | Backlog line | "A stranger can pick it up." | One plain sentence a person who missed the last three sessions could act on. | Testing |
| 12 | A rule in CLAUDE.md or a skill | "Rule, reason, my words." | What to do, then why, then the words I used when I asked for it. | Testing |
| 13 | A label in an app | "Say what it opens." | A word or two; every number carries its noun. | Testing |
| 14 | Family trip page | "As a parent would say it." | Write the label as a parent would say it, then shorten it; weekday on dates. | Testing |

## What the tests found

Two experiments measured rows 1 and 2. Both used made-up tasks and a bare model, with no
`CLAUDE.md` loaded.

**The cue experiment.** I added one short cue to the system prompt and changed nothing else. There
were 14 arms, from "Text me." to no cue at all. Each arm got **30 replies**: 5 runs on each of **3 models** (Haiku, Sonnet
and Opus) and **2 tasks**. One task was a reply to a comment about a made-up bug fix. The other was
an ideas turn about a weekly digest. A blind grader read each reply and said whether its first
sentence answered the question.

| Cue | First sentence answered (of 30) | Words on average |
|---|---|---|
| "One line." | **29** | **89** |
| "Be brief." | 20 | 157 |
| "Be concise." | 20 | 179 |
| "Text me." | 13 | 200 |
| No cue | 13 | 251 |

- **"Text me" did no better than "be concise".** It was 13 of 30 against 20 of 30. That gap is too
  small to call with 30 replies each (p = 0.119). It does not show the two are the same, only that
  these runs could not tell them apart.
- **"Text me" was shorter than no cue** (**200 words against 251**), but it was not shorter than
  "be concise" (**179**).
- **"One line." stood apart**: **29 of 30** first sentences answered, **89 words** on average. With
  14 cues, this is one comparison of many, so I read it as a strong lead, not a final answer.
- **"Voicemail." was the odd one.** The model opened with a greeting, and only **5 of 30** first
  sentences answered.

**The ideas experiment.** Earlier, Claude helped a made-up person think an idea through over several
turns, on Opus, **10 conversations per tone**. Told to text, it wrote about **230 words a turn**.
Told to be concise, about **239**. With no tone line, about **390**. Told to write a memo, about
**794**. No tone made a clear difference to how often the person reached a plan.

So for row 2 the honest cue is the plain one. "Be concise." shortens replies about as well as
anything I tried. For row 1, "One line." is the clear lead.

## Set it up

Put the cue near the top of the skill that writes that kind of thing, with one line on what it means:

```markdown
## How to write it

One line. The answer first: what changed and where. Nothing the reader didn't ask about.
```

For chat, the session is the place. Add the cue to your `CLAUDE.md`:

```markdown
In chat, be concise: one idea per short paragraph, point first.
```

A made-up example of row 1, for a toy company's planning board:

> Fixed: the Plush fox card now stays in the "Making" column after a refresh.

## What it looks like

![The cheat sheet as one card: fourteen kinds of writing, each with its cue, two marked tested and twelve marked testing](/img/claude-code/one-cue-for-each-thing-claude-writes.png)

The card reads top to bottom. Rows 1 and 2 are the tested cues. The other twelve are cues I use or
plan to try, each waiting for its own experiment.

## Why it works

- **A cue names a reader.** "One line" tells Claude what the reader will see, not only how long to
  be.
- **A skill loads only for its task.** The commit cue never leaks into the LinkedIn post.
- **Testing keeps it honest.** My favourite cue lost. Without the test, it would be on this page as
  a rule.

## Related

- The "How I Used Claude Today" series on LinkedIn.
