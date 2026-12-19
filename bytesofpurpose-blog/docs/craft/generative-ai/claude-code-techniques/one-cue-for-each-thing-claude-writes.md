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

### Under every cue: ASD-STE100

One rule sits under all fourteen cues: "Write to ASD-STE100." ASD-STE100 is Simplified Technical
English, the controlled English that aircraft maintenance manuals are written in. It asks for short
sentences, one instruction per sentence, active voice, and one word for one meaning. Claude knows
the standard by name, so two words stand in for a whole style guide. The cue above each row still
picks the shape (one line, a question first, numbered arrows); ASD-STE100 keeps the words plain
inside that shape. It is **Testing**: no experiment here has measured it yet.

## What the tests found

Two experiments measured rows 1 and 2. Read them as a first look, with these limits:

- **Made-up tasks, bare model.** The cue sat in the system prompt, one turn, medium effort. No
  `CLAUDE.md`, no skills. Whether a cue helps on top of your own rules is a test I haven't run yet.
- **Three wordings per cue.** Each arm mixed three wordings ("One line.", "Answer in one line.",
  "Reply in a single line."). The names below label the arm, not the exact words.
- **A model graded.** A blind grader (Claude Sonnet) read each reply and said whether its first
  sentence answered the question. I picked that measure after a small pilot run, before the counted
  runs. I read only a sample of replies by hand.

**The cue experiment.** There were 14 arms, from "Text me." to no cue at all. Each arm got
**30 replies**: 5 runs on each of **3 models** (Haiku, Sonnet and Opus) and **2 tasks**. One task
was a reply to a comment about a made-up bug fix. The other was an ideas turn about a weekly
digest. The grader also flagged replies that said something the made-up log didn't support.

| Arm | First sentence answered (of 30) | Words on average | Said something the log didn't support (of 30) |
|---|---|---|---|
| "One line." | **29** | **89** | **3** |
| "Be brief." | 20 | 157 | 11 |
| "Be concise." | 20 | 179 | 17 |
| "Text me." | 13 | 200 | 16 |
| No cue | 13 | 251 | 19 |

- **"Text me" and "be concise" could not be told apart.** It was 13 of 30 against 20 of 30
  (p = 0.119), leaning toward "be concise". With 30 replies each, these runs could only spot a gap
  of about **10 of 30**, and this gap was 7. By my own rough calculation, the 95% range for the gap
  runs from about **48 points in favour of "be concise" to 1 point in favour of "text me"**, so a
  real lead for "be concise" is possible.
- **"Text me" ran shorter than no cue** (**200 words against 251**), and longer than "be concise"
  (**179**). Word counts are averages, read for direction, not tested.
- **"One line." stood apart**: **29 of 30** first sentences answered, **89 words** on average, and
  only **3 of 30** replies said something the log didn't support. The measure favours it, since a
  one-line reply is its own first sentence. With 14 arms it is also one comparison of many, so I
  read it as a strong lead, not a final answer.
- **"Voicemail." was the odd one.** The model opened with a greeting, and only **5 of 30** first
  sentences answered.

**The ideas experiment.** Earlier, Claude (Opus) helped a made-up person, played by another model,
think an idea through over several turns: **10 conversations per tone**, two made-up scenarios. The
main count was "handled it": the person reached a plan and Claude found at least 3 of their 4
hidden needs. Text 1 of 10, memo 2, concise 3, Slack message 4, no tone line 1. At 10 each, only a
gap of about **6 of 10** would show, so these could not be told apart. Length did differ: about
**230 words a turn** told to text, **239** told to be concise, **390** with no tone line and
**794** told to write a memo. The memo tone also stated things the person never said in **7 of 10**
runs, against **2 of 10** for text (p = 0.07, short of the usual 0.05).

So row 2's "Be concise." is a lean, not a win. It was shorter than no cue in both experiments, and on
the ideas task it answered first in **15 of 15** replies, level with "One line." (which was
shorter). Picking "be concise" over "one line" for chat is my choice, since a chat turn often needs
more than one line; the runs didn't test that. For row 1, "One line." is the clear lead.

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

The card reads top to bottom. Rows 1 and 2 are the measured cues. The other twelve are cues I use or
plan to try, each waiting for its own experiment.

## Why I think it works

This part is my reasoning from Claude Code's docs, not something these runs tested.

- **A skill loads only for its task.** So the commit cue stays out of the LinkedIn post, which a
  session-wide style can't promise.
- **A short cue is easy to test.** Two to six words in one place can be swapped and measured, the
  way rows 1 and 2 were.
- **Testing keeps it honest.** My favourite cue didn't stand out. Without the test, it would be on
  this page as a rule.

## Related

- The "How I Used Claude Today" series on LinkedIn.
