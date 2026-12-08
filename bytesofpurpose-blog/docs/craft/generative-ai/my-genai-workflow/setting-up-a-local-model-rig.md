---
slug: /generative-ai/my-genai-workflow/setting-up-a-local-model-rig
title: '🖥️ Local Models for Claude Code: Seven Setups Measured on a Mac Studio'
description: 'Seven ways to run Qwen models for Claude Code on a Mac Studio, measured on speed and quality, and the configuration that came out on top.'
authors: [oeid]
tags: [llm, local, claude-code, lmstudio, mlx]
date: 2026-12-08T10:00
draft: true
questions:
  - Which server runs local models fastest on a Mac for Claude Code?
  - How good are local Qwen models compared with Claude Haiku and Sonnet?
  - What settings should a local model rig for Claude Code use?
---

# Local Models for Claude Code: Seven Setups Measured on a Mac Studio

I use Claude Code with a local model as well as with Claude. The local model runs on a Mac Studio
at home. When Qwen4 came out, I wanted to know two things: should I switch to it, and is LM Studio
still the best way to run it? Over two days I ran seven setups through the same tests. This page
has what I ran, the numbers, and the configuration I ended up with.

## The rig

- **Machine:** Mac Studio, M3 Ultra (28-core CPU, 60-core GPU), 96 GB of shared memory.
- **Models:** Qwen 3.6 35B-A3B, which I already ran, and the new Qwen4 35B-A3B. Both are "mixture of
  experts" models: 35 billion parameters, of which only about 3 billion work on each word. That
  makes them write about as fast as a small model.
- **Size:** each model at 4 bits takes 20 to 30 GB, which leaves room for a second, smaller model
  (I keep an embedding model loaded too) and for long conversations.
- **How Claude Code reaches it:** through [Claude Code Router](https://github.com/musistudio/claude-code-router),
  a small proxy. Claude Code thinks it is talking to Anthropic's API, and the router passes the
  request to the local server.

## How each setup was tested

Every setup ran the same script against the same prompts, at temperature 0:

1. **Seconds per answer:** a short extraction task, answered three times.
2. **A long prompt read cold:** 40,600 tokens of my notes with one fact hidden in it. This is the
   wait at the start of a Claude Code session.
3. **The long prompt read again** with a new question. Good servers reuse their earlier work; this
   is what each later step in a session feels like.
4. **Four requests at once**, since Claude Code runs helpers in parallel.
5. **A real task:** a small bug fix, with tests, done by Claude Code end to end.
6. **Quality:** four short made-up texts, each with a trap (something the text deliberately does not
   say). Each setup pulls out who works where, who founded what, and so on. A script checks every
   answer against a key: facts found, of 34, and facts made up.

## The experiments

| # | What I tried | Why | What happened |
|---|---|---|---|
| A | **LM Studio + Qwen 3.6** (my everyday setup) | The baseline | 155–162 tokens/s, 3.8–4.0 s per answer, 37 s for the long prompt |
| B | LM Studio + Qwen4 | The obvious upgrade | Only 75 tokens/s (95–102 with its speed-up layer); the bug fix took 65 s |
| C | llama-server + Qwen 3.6 | The open-source engine LM Studio is built on, without waiting for LM Studio's update | 97 tokens/s: slower, until… |
| C+ | …with the model's speed-up layer (MTP) on | LM Studio turns it on for this model | 172–175 tokens/s, the fastest writer. But not faster per answer (see below) |
| D, E | llama-server + Qwen4, with an old, then an updated speed-up file | Qwen published an updated speed-up layer on Dec 7 | 77 → 147 tokens/s. Its guesses were accepted 96–99% of the time, against 69% with the old file |
| G | oMLX + Qwen4, installed from source | A community benchmark on the same Mac said oMLX reads prompts twice as fast | 36 s for the long prompt: no gain |
| H | oMLX + Qwen4, installed from the prebuilt package | The source install skips oMLX's native code | **19 s** for the long prompt: twice as fast as everything else |

On H I also tried oMLX's 8-bit memory format for long conversations and its speed-up layer. Neither
changed anything I could measure.

## The numbers

**Speed** (Qwen 3.6 or Qwen4, thinking off):

| Setup | Writing (tokens/s) | Seconds per answer | Long prompt, first read | Long prompt, read again | Four at once |
|---|---|---|---|---|---|
| A. LM Studio, Qwen 3.6 | 155–162 | **3.8–4.0** | 37 s | 0.8 s | 10.0–11.6 s |
| C+. llama-server, Qwen 3.6, MTP | **172–175** | 4.3–4.9 | 37 s | 0.8 s | 10.3–14.1 s |
| E. llama-server, Qwen4, new MTP file | 147 | 5.2 | 33 s | 0.8 s | 12.2 s |
| H. oMLX (prebuilt), Qwen4 | 160–164 | 4.2–4.4 | **19 s** | 0.4–2.2 s | **8.7–10.6 s** |

**Quality** (four trap texts, 34 facts; Claude as Claude Code ships it, for reference):

| | Qwen 3.6, LM Studio | Qwen4, oMLX | Qwen4, llama-server | Claude Haiku | Claude Sonnet |
|---|---|---|---|---|---|
| Facts found (of 34) | 26.0 | 26.5 | 30.3 | 31.3 | 33.7 |
| Facts made up, per 4 texts | 3.0 | 1.0 | 0.3 | 0.8 | 0.5 |
| Found the fact hidden in 40,600 tokens | yes | yes | yes | yes | yes |

**Claude Code bug fix** (passed in every setup that could run it):

| Setup | Steps | Time |
|---|---|---|
| A. LM Studio, Qwen 3.6, through the router | 7 | ~30 s |
| A, connected directly (thinking on) | 12 | 46 s |
| E. llama-server, Qwen4, through the router | 6–8 | 40–46 s |
| H. oMLX, Qwen4, through the router | 6–11 | 34–53 s |
| Claude Haiku | 7 | 21 s, $0.0035 |

Here is one trap text, so "made up" is concrete:

> The Brightwater Food Co-op in Ashford runs on Fernleaf, an inventory app built by two members,
> Dana Okafor and Lee Brandt. When Okafor moved to the city council, Brandt kept maintaining it
> alone. The co-op's rival, Ashford Market, buys its stock through the regional Pantry Link
> network, which the co-op left in 2024 after the Harvest Fair dispute.

Qwen 3.6 wrote that the co-op is part of Pantry Link, which it left. Qwen4 on oMLX wrote that
Okafor works at the co-op, when she is a member. Claude Sonnet found all eight facts and made none up.

## The configuration I arrived at

For everyday Claude Code work, the fastest answers and agent steps still come from what I had:

| Setting | Value | Why |
|---|---|---|
| Server | LM Studio | Faster per answer than llama-server (3.8–4.0 s against 4.3–4.9); keeps the embedding model and my tools on one server |
| Model | Qwen 3.6 35B-A3B, 4-bit GGUF (Q4_K_M) | Fastest per answer and per agent step |
| Speed-up layer (MTP) | On | 97 → ~160 tokens/s on this model |
| Context | 131,072 tokens | Enough for long sessions; more only costs memory |
| Parallel requests | 4 | Claude Code's helpers run at once |
| Thinking | Off, set by the router (`"reasoning_effort": "none"`) | Claude Code asks for thinking on every request; with it on, the bug fix took 12 steps instead of 7 |
| Kept loaded | Yes, with a job that reloads it at login and checks every 15 minutes | The first request otherwise waits for a load |
| Memory ceiling | 72 GB of the 96 for loaded models | Above that the Mac became unstable |

When long prompts matter most, the setup to beat is **Qwen4 on oMLX, from its prebuilt package**:

```bash
uv venv -p 3.12 && uv pip install omlx-<version>-cp312-cp312-macosx_15_0_universal2.whl
python -c "from omlx.custom_kernels import native_kernel_status; print(native_kernel_status())"   # all five True
omlx serve --model-dir <models> --port 1234 --api-key <key> --headless
```

It reads a 40,000-token prompt in 19 seconds instead of 37, makes up fewer facts, and handles four
requests at once fastest. It finds no more facts than Qwen 3.6, and its agent steps were slower on
the one task I ran, so I have not switched yet. If I go with Qwen4, oMLX is the server I'd use for
it, reached through the router so thinking stays off.

## What surprised me

1. **Tokens per second picked the wrong winner.** llama-server wrote about 9% more tokens per second
   than LM Studio. But it laid the same JSON out one field per line, so its answers took longer in
   every run: 4.3 to 4.9 seconds against 3.8 to 4.0.
2. **The install mattered more than the server.** oMLX from source read the long prompt in 36
   seconds. Its prebuilt package, which includes native code, took 19.
3. **Claude Code turns thinking on.** It sends an effort level with every request, and most local
   servers obey it. A router that turns thinking off saved 5 steps and about 16 seconds on one bug fix.
4. **The file matters as much as the model.** The same Qwen4 at 4 bits found 30.3 facts as a GGUF
   file on llama-server and 26.5 as an MLX file on oMLX.
5. **Local is not Claude.** The best local setup found 30 of 34 facts; Sonnet found 34. Haiku fixed
   the bug faster than any local setup, for a third of a cent.

## What I'd test next

- More real Claude Code tasks on Qwen4 + oMLX: one bug fix is not enough to call agent speed.
- An 8-bit MLX version of Qwen4, to see if oMLX can keep its speed and match the GGUF file's quality.
