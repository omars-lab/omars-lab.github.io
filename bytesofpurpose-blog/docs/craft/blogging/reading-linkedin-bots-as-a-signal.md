---
title: 'Tip: Read LinkedIn Bots as a Signal, Not a Target'
description: 'What LinkedIn comment bots pick and skip, with counts from running their own pickers offline, and why baiting them buys nothing.'
slug: /blogging/reading-linkedin-bots-as-a-signal
sidebar_label: '🤖 Read LinkedIn Bots as a Signal'
authors: [oeid]
tags: [linkedin, bots, writing, ai, research]
draft: true
questions:
  - What kind of LinkedIn posts do comment bots pick?
  - Do hashtags draw LinkedIn bots?
  - Should I write posts that attract engagement bots?
  - What does LinkedIn do to posts boosted by bots or pods?
---

## What I observed

Do you write on LinkedIn and wonder whether bots are behind your likes and comments? If so, this
page is for you.

My post on keeping Claude Code session logs got **250 saves and 6 sends** in its first two days.
When I went looking for bots behind it ([Did Bots Make My Post Go Viral?](/craft/blogging/did-bots-make-my-post-go-viral)),
I found that **no bot we found can save a post or send it**. So those came from people. Along the
way I ran the bots' own post pickers on my posts, and they told me something about writing too.

## The tip

**Read bots as a signal, don't bait them.** Write the specific, first-hand post a reader would
save. One bot that judges posts with a model, given an AI-tools audience I set, picked my most
specific post every time, and the bots you could bait only like or comment. Bots and pods that engage for you aren't allowed on LinkedIn, and LinkedIn
says it cuts the reach of posts it thinks were boosted.

## What the bots' pickers reward

These come from running each bot's picking logic offline: rule filters rebuilt from its code, and
its prompt sent to Claude Haiku. The posts were 9 of mine and 21 made up. Three runs per post is a
first look: **counts, not rates**.

### Words

- **Broad words, not phrases.** [n8n template 9385](https://n8n.io/workflows/9385) searches for
  "AI", "Automation", "SaaS", "Kubernetes", "Azure", "AWS" and "n8n". Read as whole words, it keeps
  **3 of my 9 posts**: the three with "AI" as a word. My session-logs post has no standalone "AI",
  so it misses.
- **Substring matchers pass almost anything.** [Lyasuk's bot](https://github.com/Lyasuk/test_task_25_05_2025)
  matches keywords inside words, so "ai" hits "again" or "maintain". It kept **9 of 9** of my posts
  and **17 of 21** made-up ones.
- **No bot made up my distinctive words.** The one bot that writes its own search terms
  (n8n template 6764) never produced "gold mine", "Claude Code", "Claude", "session log", "tokens",
  "ccusage" or "$70K": **0 of 120** terms (80 on Haiku, 40 on Sonnet).

### Length and the opening

- **Minimums** run from 30 characters (maximally0) and 50 (dancolta) to 200 (Lyasuk) and over 350
  (n8n 9385).
- **One bot reads only the first 400 characters** (zackfounder). Whatever you want judged has to be
  in the opening.

### Shape

- **Skipped:** "I'm proud to announce", "Excited to share", "Agree?", "What do you think?", emoji
  bullet lists and "hook-and-reveal storytelling" (clawborrator); "repost this", "comment … for …
  access/free", "drop a … in comments" and hiring posts (maximally0).
- **Favoured: specific, first-hand posts.** In a feed of 22, one of my posts among 21 made-up ones,
  [clawborrator](https://github.com/clawborrator/worker_v1-example-linkedin-engager-repo) with an
  AI-tools audience we made up picked my session-logs post **3 of 3 times**, over a made-up
  "RAG is dead" post. With its own industrial audience, it picked none of mine.
- **Judges that see one post at a time** liked my posts as often as or more than the made-up ones:
  PacemakerX said Like on **25 of 27** runs (made-up posts 46 of 63).
- **Several posts under one name read as automated.** In a first batch that put all my posts under
  one stand-in name, zackfounder skipped **139 of its 188** decisions, giving as its reason a
  repetitive, automated-looking or own account.

### Timing

- **Age windows:** 24 hours (n8n 9385), 48 hours (claude-dev-code), 4 days (dancolta), about 2
  weeks (clawborrator).
- **Crowd limits:** dancolta skips posts with over 150 comments, clawborrator over about 200.
  sbknext needs at least 10 reactions first.

## Hashtags

Only a hashtag-search bot reacts to tags.

- [sbknext](https://github.com/sbknext/bots-linkedin) searches `#AgenticAI #AIEngineering
  #SelfImprovingAI #LLM #AITooling`, finds only posts that carry one, and only likes.
- Adding `#LLM` or `#AgenticAI` to my session-logs post made sbknext find it, and raised its
  Lyasuk score from 12 to 14.
- A made-up tag (`#AIGoldMine`), `#ClaudeCode` alone, or no tag line changed no rule picker's
  answer.
- **No judge changed its answer** across the six tag versions I tried.
- LinkedIn's 2026 statements on the feed and on authentic content don't mention hashtags. The feed
  rebuild says ranking reads what a post is about.

So I added no new tag. A common tag buys one automated like; a coined one buys nothing.

## What bots can't give

- **Saves and sends.** No repo read for this work (about 40) has code that saves a post or sends
  it by private message, and no paid tool page lists either. The bots like, comment, sometimes
  repost and message people.
- **Reach outside your network.** A pod only reaches a post its author submits, and its members
  follow each other.

## What LinkedIn says

- **The rules.** LinkedIn's User Agreement (in force 3 November 2025, section 8.2) says members must
  not "Use bots or other unauthorized automated methods to… create, comment on, like, share, or
  re-share posts, or otherwise drive inauthentic engagement".
- **13 March 2026**, [Authentic content and conversations](https://news.linkedin.com/2026/authentic-content-and-conversations):
  automated comments, posted "using a browser extension, script, or third party tool", "aren't
  allowed on LinkedIn". An engagement pod is "a coordinated group of people that like, comment and
  share posts". LinkedIn lists "flagging posts that look artificially boosted" and "sometimes
  reducing reach".
- **12 March 2026**, [Improving the feed](https://news.linkedin.com/2026/ImprovingTheFeed): "We want
  the Feed to be relevant to your interests, not a popularity contest." Posts may come "from your
  network or professionals you haven't met yet".
- **4 June 2026**, [Keeping conversations real](https://news.linkedin.com/2026/keeping-conversations-real-on-linkedin):
  it targets "Responses that simply restate the original post", and such responses are "less likely
  to be widely distributed beyond a person's immediate network".

## Why it works

- **The bots you could bait are the weakest.** The keyword and hashtag bots like or comment, about
  one each. They can't give the saves and sends a useful post earns.
- **The bots that judge posts reward what readers reward.** Specific, first-hand, not promotional.
- **Baiting risks the reach you want.** LinkedIn says it flags boosted posts and sometimes reduces
  their reach.

## How sure I am

- The judges ran on Claude Haiku, not the bots' own models (GPT-4o, Gemini, Sonnet).
- The audiences and brand the judges used are ones we made up; real bots build them from their
  owner's profile.
- Whether a bot's feed or search would ever show it a post can't be tested offline.
- Closed tools (Lempod, Podawaa, Linkboost) could not be inspected.

## Related

- [Did Bots Make My Post Go Viral?](/craft/blogging/did-bots-make-my-post-go-viral): the
  research behind this page, the trigger-word table and the checks you can run.
- [Tip: Keep Your Claude Code Session Logs](/craft/generative-ai/claude-code-techniques/keep-your-claude-code-session-logs):
  the post that started it.
