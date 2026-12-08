---
name: write-post-journey
description: Write "The journey" section of an experiment or comparison post — a short first-person narrative of the questions the author asked, in the order they came up, and what he did to answer each, WITHOUT giving the answers — plus the matching "Appendix: the questions" (each question's strategy and short answer). Use when a post covers several rounds of testing or proof-of-concept work ("seven setups measured", "what I tried"), when asked to "add a journey section", "tell the story of the questions", "narrate how we got here", or when lmstudio-tuning's step 5b writes up a round. Not the /journey docs home or discover-my-journey (those are about the author's own drivers, not one post's line of inquiry).
---

# Write a post's journey

An experiment post has two jobs: tell the reader how the inquiry went, and give them the numbers.
Mixing the two makes the story hard to follow and the numbers hard to find. So the post opens with
**The journey**: the questions, in the order they came up, and what was done to answer each. The
answers wait for **The numbers**. Each question's strategy and short answer go in **Appendix: the
questions** for the reader who wants them side by side.

Example in this repo: `bytesofpurpose-blog/docs/craft/generative-ai/my-genai-workflow/setting-up-a-local-model-rig.md`.

## Scripts — when to use each

| Script | What it does | When to use | Command |
|---|---|---|---|
| `scripts/check-journey.py` | Reads the post's `## The journey` section sentence by sentence and flags any that gives an answer away: numbers with units (s, GB, tok/s, %), result words (faster, slower, better, won, beat, doubled) and scores. Questions and claims others made ("a benchmark saying…") are allowed. Exit 1 when it flags anything | After writing or editing the section, before committing | `.claude/skills/write-post-journey/scripts/check-journey.py <post.md>`; `--test` runs its self-tests |

## Gather the questions, in order

Work from what actually happened, not a tidy outline written afterwards:

- the decision records and test logs (dates, what each round changed);
- `git log` on the records and the post;
- the session's own notes: what result, release, reader's claim or doubt set off the next round.

For each question, write down three things: what set it off, the question itself, and what was done
to answer it. Six to ten questions is typical; merge any that were answered by one run.

## Write the section

- **Ask the questions the reader would ask, in their words.** "Is it better than the model I run
  today?" and "is there a better way to run these models, settings I was overlooking?", not a
  method question like "was I measuring the model or the server?". The method goes in what was done.
- **First person, past tense, one question per paragraph.** "Those numbers raised a second question:
  was I measuring the model, or the server running it?"
- **Name the trigger without its result.** "Those numbers raised a question" or "when my first
  install's numbers came in" tells the reader something happened without saying what. Never
  "it was slow" or "it won".
- **Say what was done, concretely**: what was installed, run, written or compared, in plain words.
  Name each tool once, with a few words on what it is.
- **No numbers, scores or verdicts.** Dates are fine.
- **Keep the order true**, including detours ("along the way I noticed…").
- **End with two links:** to `#the-numbers` for what was found, and to `#appendix-the-questions` for
  each question with its strategy.
- Place it right after the post's opening context (for example "The rig"), before the test method.

## Write the appendix

`## Appendix: the questions`, first of the appendix sections. Open with one line tying it to the
journey, then one `###` per question, numbered, each with:

- **Strategy.** How the question was set up to be answered fairly (what was held constant, what was
  measured, what reference was used).
- **Short answer.** One to three sentences, with the key numbers, linking to where the detail is.

The post's front-matter `questions:` list holds the same questions, in the same order.

## Check

1. Run `scripts/check-journey.py <post.md>` and reword anything it flags.
2. Read the journey with the rest of the page hidden: could a reader guess any result? If so, reword.
3. The blog's own checks: `make validate-structure`, and look at the page through the local preview.

## Don't

- Don't summarise findings at the end of the journey; that is what the numbers and "What surprised
  me" are for.
- Don't invent a cleaner order than the real one, or questions that were never asked.
