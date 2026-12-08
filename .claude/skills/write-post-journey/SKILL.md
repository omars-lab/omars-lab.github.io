---
name: write-post-journey
description: Write "The journey" section of an experiment or comparison post — the first-person story behind the post's appendix sections, in the order things happened: each question the author asked, what he did to answer it, and the key observation it led to, in words, linked to the appendix section or table that shows it — plus the matching "Appendix: the questions" (each question's strategy and short answer). Use when a post covers several rounds of testing or proof-of-concept work ("seven setups measured", "what I tried"), when asked to "add a journey section", "tell the story of the questions", "narrate how we got here", or when lmstudio-tuning's step 5b writes up a round. Not the /journey docs home or discover-my-journey (those are about the author's own drivers, not one post's line of inquiry).
---

# Write a post's journey

An experiment post has two jobs: tell the reader how the inquiry went, and give them the evidence.
**The journey** tells the story. The **appendix** sections and **the numbers** hold the evidence.
The journey is the story behind the appendix: each step links to the section that shows it. A reader
can follow the story alone, or jump from any step to its proof.

Example in this repo: `bytesofpurpose-blog/docs/craft/generative-ai/my-genai-workflow/setting-up-a-local-model-rig.md`.

## Scripts — when to use each

| Script | What it does | When to use | Command |
|---|---|---|---|
| `scripts/check-journey.py` | Reads the post's `## The journey` section and flags two things. First, numbers with units or scores (s, GB, tok/s, %, "31 of 34"): they belong in the tables, and the journey says it in words ("half the speed"). Second, any paragraph with no link to a section of the post. Exit 1 when it flags anything | After writing or editing the section, before committing | `.claude/skills/write-post-journey/scripts/check-journey.py <post.md>`; `--test` runs its self-tests |

## Gather the steps, in order

Work from what actually happened, not a tidy outline written afterwards:

- the decision records and test logs (dates, what each round changed);
- `git log` on the records and the post;
- the session's own notes: what result, release, reader's claim or doubt set off the next round.

For each step, write down four things:
- what set it off;
- the question;
- what was done;
- the key observation, and which appendix section or table shows it.

Six to ten steps is typical. Merge any that one run answered.

## Write the section

- **Open with one line** saying this is the story behind the appendix's questions, with a link.
- **Ask the questions the reader would ask, in their words.** "Is it better than the model I run
  today?" and "is there a better way to run these models, settings I was overlooking?", not a
  method question like "was I measuring the model or the server?". The method goes in what was done.
- **One step per paragraph, first person, past tense:** what set it off, the question, what was done,
  then the key observation in **bold**.
- **Observations in words, numbers in the tables.** "It wrote at half the speed", "the fix took fewer
  steps", "as many facts as Haiku". Each must match the tables exactly, so check every one against
  them.
- **Link every observation** to where it is shown: an appendix section, a numbered appendix question,
  an experiment row, or the numbers. The observation is the reason for the next question, so the
  link lets the reader check the turn in the story.
- **Name each tool once**, with a few words on what it is.
- **Keep the order true**, including detours ("another setting I had been overlooking…").
- **End with where it left you**, linking to the post's conclusion (for example "The configuration I
  arrived at") and to the numbers.
- Place it right after the post's opening context (for example "The rig"), before the test method.

## Write the appendix

`## Appendix: the questions`, first of the appendix sections. Open with one line tying it to the
journey, then one `###` per question, numbered, each with:

- **Strategy.** How the question was set up to be answered fairly (what was held constant, what was
  measured, what reference was used).
- **Short answer.** One to three sentences, with the key numbers, linking to where the detail is.

The post's front-matter `questions:` list holds the same questions, in the same order. The journey
links to each numbered question by its heading's id (Docusaurus drops the dot and punctuation:
`### 1. Is Qwen4 better…` becomes `#1-is-qwen4-better-…`); check every link in the browser.

## Check

1. Run `scripts/check-journey.py <post.md>` and fix anything it flags.
2. Check every bold observation against the table it links to.
3. In the browser, click every link in the journey: each must land on its section.
4. The blog's own checks: `make validate-structure`.

## Don't

- Don't put numbers in the journey; say it in words and link to the table.
- Don't add an observation the tables don't show.
- Don't invent a cleaner order than the real one, or questions that were never asked.
