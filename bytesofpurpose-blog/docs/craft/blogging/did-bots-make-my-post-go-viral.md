---
title: 'Did Bots Make My Post Go Viral?'
description: 'A LinkedIn post of mine got 28,838 impressions and 250 saves. What LinkedIn bots look for, what they can and cannot do, and how I checked.'
slug: /blogging/did-bots-make-my-post-go-viral
sidebar_label: '🤖 Did Bots Make My Post Go Viral?'
authors: [oeid]
tags: [linkedin, bots, ai, claude-code, research]
draft: true
questions:
  - Can LinkedIn engagement bots make a post go viral?
  - What words do LinkedIn comment bots look for?
  - Can a bot save or send a LinkedIn post?
  - How can I tell whether bots touched my post?
---

## What I observed

Ever had a post take off and wondered if bots did it? If so, this page is for you.

My LinkedIn tip on keeping your Claude Code session logs got **28,838 impressions in its first two
days**, **67.5 times the median** of my 7 other posts with numbers. **99% came from outside my
network**, and **250 people saved it**. The tip said to "Treat your session logs as a gold mine",
and I wondered: do words like that draw bots?

These are the numbers from LinkedIn's export on day 2:

| | Count |
|---|---|
| Impressions | 28,838 |
| Members reached | 21,551 |
| Out of network | 99% |
| Reactions | 180 |
| Comments | 41 |
| Saves | 250 |
| Reposts | 8 |
| Sends | 6 |

## What I did

1. **Two researchers, separately.** Two research agents each went through LinkedIn engagement
   bots on their own: open-source repos on GitHub, skill packs, workflow templates, paid tools and
   engagement pods (groups that like and comment on each other's posts on purpose).
2. **A checker.** A third agent compared the two reports, re-opened 11 of the sources itself, and
   wrote down where they agreed and where they didn't.
3. **The bots' own pickers, run offline.** Rather than only reading their keyword lists, I ran the
   part of each bot that decides what to search for and which posts to engage with, on 9 of my
   posted posts and 21 made-up ones. The rule-based filters were rebuilt from each repo's code. The
   bots' prompts went to Claude Haiku (and one to Sonnet too): **738 model calls, $0.46**.

**Nothing touched LinkedIn.** No bot ran against it, and no account, browser or login was used.

## The answer

**Bots could account for a few of the 41 comments and some reactions. They can't account for the
250 saves or the 6 sends, and they're a poor fit for the reach.**

- **No bot saves or sends.** No repo, workflow template or paid tool page that either researcher
  found has code or a feature that saves another person's post or sends it by private message.
  They like, comment, sometimes repost, and message people.
- **"Gold mine" is on no list.** "Gold mine", "Claude Code", "tokens" and dollar figures appear on
  no trigger list either researcher found.
- **No bot went looking for it.** The one bot that writes its own searches made **0 of 120**
  terms with "gold mine", "Claude Code", "Claude", "tokens" or "session logs" in them.
- **The reach points the other way.** LinkedIn's 2026 statements say it limits the reach of
  posts it thinks were boosted, so bot activity should lower the out-of-network share, not raise it
  to 99%.

My reading, and it is a reading, not a measurement: LinkedIn's feed matched a useful technical tip
to a large AI and developer audience, and they saved it to come back to.

## The post's words against the trigger lists

| Word in the post | On a trigger list? | Where, and what that tool does |
|---|---|---|
| "AI" | Yes | [n8n template 9385](https://n8n.io/workflows/9385) searches "Kubernetes, Azure, n8n, AWS, AI, Automation, SaaS" and likes and comments. [Lyasuk's bot](https://github.com/Lyasuk/test_task_25_05_2025) matches `"ai"` inside any word ("said", "again"), and only likes. |
| "Claude" | Yes, once | Lyasuk's list has `"claude"`, `"anthropic"`, `"llm"` and more. It likes up to 50 posts a run. Its README says the comments it writes are only printed, never posted. It has 0 stars. |
| "Claude Code" | No | Not on any list re-opened |
| "LLM" and AI tooling | Only as hashtags | [sbknext](https://github.com/sbknext/bots-linkedin) searches `#AgenticAI #AIEngineering #SelfImprovingAI #LLM #AITooling` and only likes. It only finds a post that carries one. |
| "tokens", "$", "API cost" | No | The nearest was "tokenization" in a crypto bot, and "$" only in a pattern that sets a comment's tone, not one that picks posts |
| "gold mine" | No | Zero hits in either search |

## What bots can and can't explain here

- **Comments (41): partly, possibly.** A long, fresh post about AI fits some filters, and
  feed-scrolling bots comment on whatever their owner's feed shows. Each automated account adds
  about one comment, and they arrive once a post is already spreading. They follow reach; they
  don't cause it.
- **Reactions (180): partly, possibly.** Like-only bots could add some, about one each.
- **Saves (250) and sends (6): no.** Nothing found has a save or send action. Saves ran about six
  to one ahead of comments, the opposite of a boosted post, where comments and likes would lead.
- **Impressions and the 99% out of network: a poor fit.** Pods work among members who follow
  each other, which pushes views into the network, and a pod only reaches a post its author
  submits. Making 28,000 views would take thousands of bot accounts.

## What the bots' pickers did with my posts

- **Searching.** n8n template 6764 asks GPT-4o for "a single random search term related to
  Artificial Intelligence and Business Process Automation". On Haiku (80 runs) it made up names like
  "Tuesday Morning Coffee Lab". On Sonnet (40 runs) it named products: "UiPath robotic workflows" in
  10 of 20. None of the 120 had every word of any of my posts. Of the 120, 40 used the prompt as written; for the other 80 I swapped in narrower topics ("AI agents", "developer tools", "AI, Automation, SaaS").
- **Rule pickers.** Lyasuk kept all 9 of my posts and 17 of 21 made-up ones. n8n 9385, reading
  "AI" as a whole word, kept 3 of my 9, and not the session-logs post, which never says "AI" on
  its own. sbknext never found it: it carries none of its tags.
- **Judges.** Bots that judge one post at a time said yes to the session-logs post as often as to
  my others. One judge, [clawborrator](https://github.com/clawborrator/worker_v1-example-linkedin-engager-repo),
  given an AI-tools audience we made up, picked the session-logs post **3 of 3 times** out of a feed
  of 22. With its own industrial audience, it never picked any of mine.

Bots that saw the post may have liked or commented. Nothing here says they would seek it out over
my other posts, and nothing here saves or sends.

## Checks you can run on your own numbers

1. **Members reached against impressions.** Mine were 21,551 against 28,838, about 0.75: most
   viewers saw the post about once. A few accounts looping on it would give a much lower ratio.
2. **Viewer job titles and industries.** If roles that match your topic lead, the feed's topic
   matching did the work. LinkedIn adds deliberate noise to this breakdown, so read only the broad
   shape.
3. **Read the comments one by one.** Mark each as "names a specific detail" or "restates or
   praises". Also look for:
   - near-identical comments;
   - several in the same minute;
   - one or two sentences ending in a question;
   - a commenter headline with nothing to do with your topic.

   Newer bots are told to quote one detail and ask a question, so naming a detail is only weak
   proof of a person.
4. **Compare with your other posts.** If the saves-to-comments ratio on your smaller posts looks
   similar, the shape is your audience's normal behaviour.

## How sure I am

- **"Nothing saves or sends"** rests on about 40 repos and about 15 vendor pages. Closed pod tools
  (Lempod, Podawaa, Linkboost) could not be inspected.
- **LinkedIn doesn't say** whether bot views count in impressions.
- **The judges ran on Haiku**, not the bots' own models (GPT-4o, Gemini, Sonnet). The generator
  shows how much the model matters: Haiku made up place names, Sonnet named products.
- **Three runs per post** is a first look: counts, not rates.
- **Discovery could not be run.** Whether a bot's feed or search would ever show it the post can't
  be tested offline.

## Related

- [Reading LinkedIn Bots as a Signal](/craft/blogging/reading-linkedin-bots-as-a-signal): what the
  same pickers reward, for anyone writing posts.
- [Tip: Keep Your Claude Code Session Logs](/craft/generative-ai/claude-code-techniques/keep-your-claude-code-session-logs):
  the post this page is about.
- LinkedIn's own pages:
  [How LinkedIn is improving the feed](https://news.linkedin.com/2026/ImprovingTheFeed) (12 March 2026),
  [Authentic content and conversations](https://news.linkedin.com/2026/authentic-content-and-conversations) (13 March 2026),
  [Keeping conversations real](https://news.linkedin.com/2026/keeping-conversations-real-on-linkedin) (4 June 2026).
