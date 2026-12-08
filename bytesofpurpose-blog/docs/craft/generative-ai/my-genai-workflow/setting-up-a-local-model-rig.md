---
slug: /generative-ai/my-genai-workflow/setting-up-a-local-model-rig
title: '🖥️ Before You Buy a Machine to Run AI Models at Home'
description: 'What a Mac Studio running local models gives you, how to set it up for Claude Code, and how to measure it before you trust it.'
authors: [oeid]
tags: [llm, local, claude-code, lmstudio, mlx]
date: 2026-12-08T10:00
draft: true
questions:
  - Is a machine for running AI models at home worth it?
  - How do I set up a local model so Claude Code can use it?
  - How do I tell which local setup is actually fastest and best?
---

# Before You Buy a Machine to Run AI Models at Home

I run open models on a Mac Studio at home and use them from Claude Code. Over two days I measured
seven ways of running them, on the same tasks, and scored their answers against a key. This page
is what I would want to know before spending the money: what the machine gives you, how to set it
up, how to measure it, and what surprised me.

## The machine, and what it costs

- **The rig:** a Mac Studio with the M3 Ultra chip (28-core CPU, 60-core GPU) and 96 GB of memory.
  It was listed at $3,999 when it launched in March 2025. Apple has since added a newer model, so
  check today's price before you plan around that number.
- **Why that much memory:** on a Mac the graphics chip shares the main memory. A 35-billion-parameter
  model at 4 bits takes 20 to 30 GB, and its working memory for a long conversation adds more. 96 GB
  holds one big model, a small helper model, and room to spare.
- **Which models fit well:** "mixture of experts" models. Qwen 3.6 35B-A3B and Qwen4 35B-A3B have 35
  billion parameters but use only about 3 billion for each word they write. So they write about as
  fast as a small model, while knowing about as much as a large one.

## Picking the program that runs the model

A model file needs a server: a program that loads it and answers requests. I tried three.

| Server | What it is | Good at | Watch out for |
|---|---|---|---|
| **LM Studio** | A desktop app with a built-in server | Easiest start; loads both common model formats | Updates to its engine arrive a few weeks after the open-source ones |
| **llama-server** | The server from the open-source llama.cpp project | New models and features the day they ship | You run and restart it yourself |
| **oMLX** | A server built on Apple's own MLX library | Reading long prompts fastest on a Mac | Install the prebuilt package, not from source (see below) |

## Connecting Claude Code

Claude Code can talk to any server that speaks Anthropic's API. Point it there with two settings:

```bash
ANTHROPIC_BASE_URL=http://<your-mac>:1234 ANTHROPIC_AUTH_TOKEN=<the server's key> claude --model <model-name>
```

One catch cost me the most time. **Claude Code always asks for "thinking"** (it sends an effort
level with every request), and most local servers obey. A local model that thinks before every
step is slow: on one bug-fix task it took 12 steps and 46 seconds, against 7 steps and about 30
seconds with thinking off. The fix is a small router in between that rewrites the request with
thinking off. I use [Claude Code Router](https://github.com/musistudio/claude-code-router) with
`"reasoning_effort": "none"` added to every request for the local model.

## How to measure, so you can trust the result

Most published numbers are "tokens per second". That number alone misled me. Measure what you will
feel instead:

1. **Seconds per answer** on a task you really do, not tokens per second.
2. **A long prompt read cold.** I used a 40,000-token stack of my own notes with one fact hidden in
   it. This is the wait at the start of every new Claude Code session.
3. **The same long prompt read again** with a new question. Good servers reuse their work, and this
   is what every later step in a session feels like.
4. **Four requests at once**, because Claude Code starts helpers in parallel.
5. **One real task end to end.** I used a small bug fix with tests, run through Claude Code.
6. **Quality against an answer key.** I wrote four short made-up texts, each with a trap (a fact the
   text deliberately does not state), and asked each setup to pull out who works where, who founded
   what, and so on. A script checks each answer against the key: facts found, and facts made up.

## What I measured

All on the same Mac Studio, thinking off, the same prompts. Claude Haiku and Sonnet are there as a
reference, run as Claude Code ships them.

| | Qwen 3.6 on LM Studio | Qwen4 on oMLX | Qwen4 on llama-server | Claude Haiku | Claude Sonnet |
|---|---|---|---|---|---|
| Facts found, 4 texts (of 34) | 26.0 | 26.5 | 30.3 | 31.3 | 33.7 |
| Facts made up, per 4 texts | 3.0 | 1.0 | 0.3 | 0.8 | 0.5 |
| Found the fact hidden in 40,000 tokens | yes | yes | yes | yes | yes |
| Reading that 40,000-token prompt | 37 s | **19 s** | 31–33 s | | |
| Seconds per answer | 3.8–4.0 | 4.2–4.4 | 5.2 | | |
| Four requests at once | 10–11.6 s | **8.7–10.6 s** | 12.2 s | | |
| Small bug fix in Claude Code | ~30 s | 34–53 s | 40–46 s | 21 s | |

Here is one of the trap texts, so you can see what "made up" means:

> The Brightwater Food Co-op in Ashford runs on Fernleaf, an inventory app built by two members,
> Dana Okafor and Lee Brandt. When Okafor moved to the city council, Brandt kept maintaining it
> alone. The co-op's rival, Ashford Market, buys its stock through the regional Pantry Link
> network, which the co-op left in 2024 after the Harvest Fair dispute.

Qwen 3.6 wrote that the co-op is part of Pantry Link, which the text says it left. Qwen4 on oMLX
wrote that Okafor works at the co-op, when the text says she is a member. Claude Sonnet got all
eight facts and made none up.

## Takeaways

1. **Compare seconds per answer, not tokens per second.** One server wrote about 9% more tokens per
   second than another, but its answers were longer for the same content (it laid the same JSON
   out one field per line). So its answers took longer in every run: 4.3 to 4.9 seconds against
   3.8 to 4.0.
2. **Check the install before you believe a benchmark.** oMLX built from source read the 40,000-token
   prompt in 36 seconds. The prebuilt package, which includes its native code, took 19 seconds:
   the same speed a published benchmark on the same Mac reported. If your numbers are far off
   someone else's on the same hardware, suspect your setup first.
3. **Turn thinking off on purpose.** Claude Code asks for it on every request. For a local model
   doing many small steps, put a router in between that turns it off.
4. **The file matters as much as the model.** The same Qwen4, packaged two ways at 4 bits, found
   30.3 facts in one format and 26.5 in another. "Qwen4 is better" was really "this Qwen4 file is
   better".
5. **A local model is not Claude.** The best local setup found 30 of 34 facts; Sonnet found 34.
   Haiku fixed the bug faster than any local setup, for about a third of a cent.
6. **Before you spend, know which part you are buying.** A home machine buys you privacy, working
   offline, no bill per request, and fast reading of long prompts you send again and again. It
   does not buy you Claude's quality. Write down the task you will use it for, then measure that
   task, on a borrowed or rented machine if you can, before you buy.

## What I decided

Nothing yet. Qwen4 on oMLX halves the wait for long prompts and makes up fewer facts. But it finds
no more facts than what I run today, and it was slower on the one real task I measured. I am running
more of those tasks before I switch.
