---
slug: /generative-ai/my-genai-workflow/setting-up-a-local-model-rig
title: '🖥️ Local Models for Claude Code: Eight Setups Measured on a Mac Studio'
description: 'Eight ways to run Qwen models for Claude Code on a Mac Studio, measured on speed and quality, and the configuration that came out on top.'
authors: [oeid]
tags: [llm, local, claude-code, lmstudio, mlx]
date: 2026-12-08T10:00
draft: false
questions:
  - Is Qwen4 better than Qwen 3.6 at the work I give it?
  - Which server runs a local model fastest for Claude Code on a Mac?
  - Does a local model hold up as Claude Code's model?
  - How close is a local model to Claude Haiku and Sonnet?
  - Which settings matter for a local model rig?
---

# Local Models for Claude Code: Eight Setups Measured on a Mac Studio

I use Claude Code with a local model as well as with Claude. The local model runs on a Mac Studio
at home. When Qwen4 came out, I wanted to know two things: should I switch to it, and is LM Studio
still the best way to run it? Over two days I ran eight setups through the same tests. This page
has what I ran, the numbers, and the configuration I ended up with.

Setting up your own rig? Start with [the key takeaways](#key-takeaways-for-your-own-rig): what to
test and what to consider before you buy.

## The rig

- **Machine:** Mac Studio, M3 Ultra (28-core CPU, 60-core GPU), 96 GB of shared memory.
- **Models:** Qwen 3.6 35B-A3B, which I already ran, and the new Qwen4 35B-A3B. Both are "mixture of
  experts" models: 35 billion parameters, of which only about 3 billion work on each word. That
  makes them write about as fast as a small model.
- **Size:** at 4 bits Qwen 3.6 takes about 23 GB and Qwen4 32 to 36 GB, which leaves room for a
  second, smaller model (I keep an embedding model loaded too) and for long conversations.
- **How Claude Code reaches it:** through [Claude Code Router](https://github.com/musistudio/claude-code-router),
  a small proxy. Claude Code thinks it is talking to Anthropic's API, and the router passes the
  request to the local server. How the pieces connect is in [the appendix](#appendix-how-it-is-wired).

## The journey

This is the story behind [the questions in the appendix](#appendix-the-questions): what I asked, in
the order it came up, what I did, and what I noticed along the way.

Qwen4 came out on December 3, and my first question was simple: is it better than the model I run
today, Qwen 3.6? I loaded it in LM Studio, the server I already used, and ran my usual speed check.
**It wrote at half the speed of Qwen 3.6** ([experiment B](#the-experiments)). A newer model of the
same size shouldn't be slower, so I began to doubt the setup more than the model.

That raised a broader question: is there a better way to run these models at all? Were there
servers, settings or configurations I was overlooking? I started with the server. LM Studio runs
models on llama.cpp, an open-source engine that has its own server, llama-server, so I ran the model
I already knew, Qwen 3.6, on that too, with the model's built-in speed-up layer (MTP) off and on.
**With the speed-up layer on, llama-server wrote faster than anything else, yet its answers still
took longer**, because it laid the same JSON out over more lines. From then on I timed whole
answers, not just writing speed ([question 2](#2-which-server-runs-it-fastest-for-claude-code)).

Another setting I had been overlooking: Claude Code asks for thinking on every request. I ran the
same bug fix with thinking on and with it off. **With thinking off, the fix took fewer steps and
less time**, so every later run went through a router that turns it off
([how it is wired](#appendix-how-it-is-wired), [question 5](#5-which-settings-matter)).

Then Qwen published an updated speed-up file for Qwen4, and I asked whether it changed the picture.
I ran Qwen4 on llama-server with the old file and with the new one. **The new file nearly doubled
its writing speed**, because the speed-up layer's guesses were now accepted almost every time
([experiments D and E](#the-experiments)).

While reading how others run these models on the same Mac, I found a benchmark saying a third server,
oMLX, reads long prompts twice as fast. Would that hold on my machine? My first install, from source,
showed no gain. I asked whether I had installed it the way the benchmark had, and tried its prebuilt
package. **That one did read long prompts in half the time: the install mattered more than the
server** ([experiments G and H](#the-experiments), [question 2](#2-which-server-runs-it-fastest-for-claude-code)).

Speed alone couldn't settle a switch, so I came back to the first question: is Qwen4 actually better
at the work I give it? Before running any model, I wrote [four short texts with traps](#appendix-the-trap-texts)
and an answer key, and a script to score answers against the key. I ran Claude Haiku and Sonnet on
the same texts as a reference. **As a GGUF file on llama-server, Qwen4 found more facts and made up
fewer. As an MLX file on oMLX, it made up fewer but found barely more than Qwen 3.6**
([question 1](#1-is-qwen4-better-than-qwen-36-at-the-work-i-give-it), [question 4](#4-how-close-is-it-to-claude)).

That made me ask whether the file was the cause. I tried the MLX file at 6 and at 8 bits. **At 6
bits it found the most facts of any local setup, as many as Haiku, and 8 bits did no better**
([the configurations in plain words](#appendix-the-configurations-in-plain-words)).

Last, I asked whether one bug fix was enough to judge a model as Claude Code's engine. It wasn't, so
I wrote two more coding tasks and ran each of them two or three times on every setup still in the
running. **Every setup passed every run, in about the same time as Haiku** ([question 3](#3-does-it-hold-up-as-claude-codes-model)).

Where that left me is in [the configuration I arrived at](#the-configuration-i-arrived-at), and the
measurements are in [the numbers](#the-numbers).

## How each setup was tested

Every setup ran the same script against the same prompts, at temperature 0:

1. **Seconds per answer:** a short extraction task, answered three times.
2. **A long prompt read cold:** 40,600 tokens of my notes with one fact hidden in it. This is the
   wait at the start of a Claude Code session.
3. **The long prompt read again** with a new question. Good servers reuse their earlier work; this
   is what each later step in a session feels like.
4. **Four requests at once**, since Claude Code runs helpers in parallel.
5. **Real tasks:** three small coding tasks with tests, done by Claude Code end to end.
6. **Quality:** four short made-up texts, each with a trap (something the text deliberately does not
   say). Each setup pulls out who works where, who founded what, and so on. A script checks every
   answer against a key: facts found, of 34, and facts made up.

Each test ran in a short window with the everyday setup taken down and put back after:

```mermaid
flowchart TD
  a["Stop the keep-loaded job<br/>unload models, stop LM Studio's server"] --> b["Start the candidate server<br/>on port 1234, under the router's model name"]
  b --> c["Run the speed script<br/>answers, long prompt, four at once"]
  c --> d["Run the extraction texts<br/>and the Claude Code tasks"]
  d --> e["Stop the candidate by its real process name<br/>check port 1234 is free"]
  e --> f["Start LM Studio's server<br/>reload both models, restart the job"]
  c -. "watch: memory over 72 GB,<br/>errors, stalls" .-> w["Stop early"]
  w --> e
```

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
| I | oMLX + Qwen4 at 6 and 8 bits instead of 4 | The 4-bit MLX file found fewer facts than the 4-bit GGUF file | At 6 bits it found the most facts of any local setup and kept the 19 s long prompt; writing dropped to 132 tokens/s |


How the experiments branched from each other:

```mermaid
flowchart LR
  A["A. LM Studio<br/>Qwen 3.6"] --> C["C. llama-server<br/>Qwen 3.6"] --> Cp["C+. add the<br/>speed-up layer"]
  A --> B["B. LM Studio<br/>Qwen4"] --> D["D. llama-server<br/>Qwen4, old layer"] --> E["E. updated<br/>speed-up file"]
  B --> G["G. oMLX from source<br/>Qwen4"] --> H["H. oMLX prebuilt<br/>native code on"]
  H --> H2["H + 8-bit memory<br/>+ speed-up layer:<br/>no change"]
  H --> I["I. 6-bit and 8-bit<br/>Qwen4 files"]
```

On H I also tried oMLX's 8-bit memory format for long conversations and its speed-up layer. Neither
changed anything I could measure.

## The numbers

**Speed** (Qwen 3.6 or Qwen4, thinking off):

| Setup | Writing (tokens/s) | Seconds per answer | Long prompt, first read | Long prompt, read again | Four at once |
|---|---|---|---|---|---|
| A. LM Studio, Qwen 3.6 | 155–162 | **3.8–4.0** | 37 s | 0.8 s | 10.0–11.6 s |
| C+. llama-server, Qwen 3.6, MTP | **172–175** | 4.3–4.9 | 37 s | 0.8 s | 10.3–14.1 s |
| E. llama-server, Qwen4, new MTP file | 147 | 5.2 | 33 s | 0.8 s | 12.2 s |
| H. oMLX (prebuilt), Qwen4 | 160–164 | 4.2–4.4 | **19 s** | 0.4–2.2 s | **8.6–10.6 s** |
| I. oMLX, Qwen4 at 6 bits | 132 | 6.2 | 19.6 s | 0.4 s | 14.1 s |
| I. oMLX, Qwen4 at 8 bits | 124 | 7.4 | 19.2 s | 0.4 s | 13.2 s |

**Quality** (four trap texts, 34 facts; Claude as Claude Code ships it, for reference):

| | Qwen 3.6, LM Studio | Qwen4 4-bit, oMLX | Qwen4 6-bit, oMLX | Qwen4 8-bit, oMLX | Qwen4 4-bit, llama-server | Claude Haiku | Claude Sonnet |
|---|---|---|---|---|---|---|---|
| Facts found (of 34) | 26.0 | 26.5–27.0 | **31.3** | 30.3 | 30.3 | 31.3 | 33.7 |
| Facts made up, per 4 texts | 3.0 | 1.0–1.3 | **0.3** | 1.0 | 0.3 | 0.8 | 0.5 |
| Found the fact hidden in 40,600 tokens | yes | yes | not run | not run | yes | yes | yes |

**Claude Code tasks.** Three small Python projects with failing tests: one bug in one file, bugs
spread over two files, and a function the tests need that doesn't exist yet. Claude Code gets "make
the tests pass, don't edit the tests". Every run below passed and left the tests alone. Seconds per
run, through the router, thinking off:

| Setup | Runs per task | One-file bug | Bugs in two files | Missing function | Memory, about |
|---|---|---|---|---|---|
| A. LM Studio, Qwen 3.6 | 3 | 28–39 s | 37–49 s | 29–34 s | 26 GB |
| H. oMLX, Qwen4 4-bit | 3 | 30–32 s | **26 s** | 28–85 s | 33 GB |
| I. oMLX, Qwen4 6-bit | 2 | 29–30 s | 28–33 s | 33–44 s | 46 GB |
| I. oMLX, Qwen4 8-bit | 2 | 29–36 s | 31–38 s | 32–47 s | 59 GB |
| Claude Haiku | 2 | **24–26 s** | 30–32 s | **26–35 s** | under 1 cent a run |

The 85 s run was one where the model went round in circles for 18 steps before it got there. Two or
three runs per task is still a small sample: read these as "about the same", not as a ranking.

Earlier, with a single bug fix, I also compared thinking on and off:

| Setup | Steps | Time |
|---|---|---|
| A. LM Studio, Qwen 3.6, through the router | 7 | ~30 s |
| A, connected directly (thinking on) | 12 | 46 s |
| E. llama-server, Qwen4, through the router | 6–8 | 40–46 s |
| H. oMLX, Qwen4, through the router | 6–11 | 34–53 s |
| Claude Haiku | 7 | 21 s, $0.0035 |

Here is one trap text, so "made up" is concrete (all four, with what each answer should and should not say, are in [the appendix](#appendix-the-trap-texts)):

> The Brightwater Food Co-op in Ashford runs on Fernleaf, an inventory app built by two members,
> Dana Okafor and Lee Brandt. When Okafor moved to the city council, Brandt kept maintaining it
> alone. The co-op's rival, Ashford Market, buys its stock through the regional Pantry Link
> network, which the co-op left in 2024 after the Harvest Fair dispute.

Qwen 3.6 wrote that the co-op is part of Pantry Link, which it left. Qwen4 on oMLX wrote that
Okafor works at the co-op, when she is a member. Claude Sonnet found all eight facts and made none up.

## The configuration I arrived at

For everyday Claude Code work, the fastest single answers still come from what I had:

| Setting | Value | Why |
|---|---|---|
| Server | LM Studio | Faster per answer than llama-server (3.8–4.0 s against 4.3–4.9); keeps the embedding model and my tools on one server |
| Model | Qwen 3.6 35B-A3B, 4-bit GGUF (Q4_K_M) | Fastest per answer, and the least memory |
| Speed-up layer (MTP) | On | 97 → ~160 tokens/s on this model |
| Context | 131,072 tokens, and the same number in Claude Code's `autoCompactWindow` | Enough for long sessions; more only costs memory. Claude Code assumes 1M tokens for a model it doesn't know, so tell it |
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

Use the **6-bit** Qwen4 file (`mlx-community/Qwen4-35B-A3B-6bit`, a 46 GB download). It reads a
40,000-token prompt in 19.6 seconds instead of 37. It finds as many facts as Claude Haiku (31.3 of 34)
and makes up the fewest of any local setup. On the three Claude Code tasks it was about as fast as my
everyday setup. What it costs: each single answer takes longer (6.2 s against 3.8–4.0), and it holds
46 GB of memory instead of about 26. I have not switched yet. If I do, this is the setup I'd switch to,
reached through the router so thinking stays off.

## Repeat an experiment

Everything below runs on macOS on Apple Silicon. Replace `<mac>` with your Mac's name on your
network and `<key>` with a key of your choosing.

**1. LM Studio (setups A and B).** Install the app, download the model in it, then load it from the
command line with the settings above:

```bash
lms load <model-key> -c 131072 --parallel 4 --identifier my-local-model
lms server start --port 1234 --bind 0.0.0.0
```

**2. llama-server (setups C to E).** Take the Mac build from llama.cpp's
[releases page](https://github.com/ggml-org/llama.cpp/releases) (`llama-<tag>-bin-macos-arm64.tar.gz`),
unpack it, and start it with the same context and parallel settings:

```bash
llama-server -m <model.gguf> --alias my-local-model -c 131072 -np 4 --kv-unified -ngl 999 -fa on \
  --reasoning off --host 0.0.0.0 --port 1234
# speed-up layer for Qwen 3.6 (built into its file):   add  --spec-type draft-mtp
# speed-up layer for Qwen4 (a separate file):          add  -md mtp-Qwen4-35B-A3B-Q8_0.gguf --spec-type draft-mtp
```

`--reasoning off` wins over Claude Code's request, so llama-server with Qwen 3.6 works without the
router. Qwen4's chat template refuses that combination, so Qwen4 needs the router.

**3. oMLX (setups G and H).** Install from the prebuilt package on oMLX's
[releases page](https://github.com/jundot/omlx/releases), not from source, and check its native code
loaded:

```bash
uv venv -p 3.12 && uv pip install omlx-<version>-cp312-cp312-macosx_15_0_universal2.whl
.venv/bin/python -c "from omlx.custom_kernels import native_kernel_status as s; print({k: v['available'] for k, v in s().items()})"
mkdir -p ~/models/serve && ln -s ~/models/Qwen4-35B-A3B-4bit ~/models/serve/my-local-model
.venv/bin/omlx serve --model-dir ~/models/serve --host 0.0.0.0 --port 1234 --api-key <key> --headless
```

The folder name becomes the model name. oMLX refuses network requests without a key, and it saves
any flag you pass as a default for next time, so always pass `--port`. It runs as a process named
`omlx-server`: stop it with `pkill -f omlx-server`, not by the command you typed.

**4. Point Claude Code at it.** Through the router: give it a provider whose address is
`http://<mac>:1234/v1/chat/completions`, whose model is `my-local-model`, and which adds
`"reasoning_effort": "none"` to every request. Or directly, thinking left on:

```bash
ANTHROPIC_BASE_URL=http://<mac>:1234 ANTHROPIC_AUTH_TOKEN=<key> claude --model my-local-model \
  --settings '{"autoCompactWindow": 131072}'
```

Either way, pass `--settings '{"autoCompactWindow": 131072}'` (your server's context size).
Claude Code doesn't recognise a local model and assumes 1 million tokens of context. Without it, a
long session grows past what the server holds and the server refuses it. With it, `/context` shows
131.1k and Claude Code compacts in time.

**5. Measure.** Time whole answers on your own task, a long prompt read cold and again, four
requests at once, and one real Claude Code task. Write the expected answers down first, so you
score against a key and not by feel.

## What surprised me

1. **Tokens per second picked the wrong winner.** llama-server wrote about 9% more tokens per second
   than LM Studio. But it laid the same JSON out one field per line, so its answers took longer in
   every run: 4.3 to 4.9 seconds against 3.8 to 4.0.
2. **The install mattered more than the server.** oMLX from source read the long prompt in 36
   seconds. Its prebuilt package, which includes native code, took 19.
3. **Claude Code turns thinking on.** It sends an effort level with every request, and most local
   servers obey it. A router that turns thinking off saved 5 steps and about 16 seconds on one bug fix.
4. **The file matters as much as the model.** The same Qwen4 at 4 bits found 30.3 facts as a GGUF
   file on llama-server and about 27 as an MLX file on oMLX. At 6 bits the MLX file found 31.3, and
   8 bits did no better than 6.
5. **Local is close to Haiku, not to Sonnet.** The best local setup found 31.3 of 34 facts, the same
   as Haiku; Sonnet found 33.7. On the coding tasks Haiku and the local setups took about the same
   time, and Haiku cost under a cent a run.

## What I'd test next

- Use the 6-bit Qwen4 on oMLX for a week of real Claude Code work, and see whether the longer single
  answers are noticeable.
- Longer Claude Code tasks, where the 19-second long-prompt read should matter more than it does on
  a small project.

## Key takeaways for your own rig

If you are setting up a local model for Claude Code, here is what I'd test and what I'd consider,
most important first.

### Things to test

1. **Thinking on against thinking off.** Claude Code asks for thinking on every request, and a local
   model obeys. Put a router in front that sets `"reasoning_effort": "none"` and run the same task
   both ways. On my bug fix it cut 12 steps to 7 ([how it is wired](#appendix-how-it-is-wired)).
2. **Seconds per whole answer, not just tokens per second.** The fastest writer in my tests gave the
   slowest answers, because it wrote more. Time what you wait for: a whole answer, and a long prompt
   read cold ([question 2](#2-which-server-runs-it-fastest-for-claude-code)).
3. **Quality on your own work, with an answer key written first.** A few short texts with traps
   showed which setups make things up, which no leaderboard told me
   ([the trap texts](#appendix-the-trap-texts)).
4. **More than one file of the same model.** The same Qwen4 scored differently as a GGUF and an MLX
   file, and at 4 and 6 bits. 6 bits was worth it; 8 was not
   ([the configurations in plain words](#appendix-the-configurations-in-plain-words)).
5. **The speed-up layer (MTP), on and off, with its latest file.** It took Qwen 3.6 from 97 to about
   160 tokens per second, and Qwen's updated file nearly doubled Qwen4's speed on llama-server
   ([the experiments](#the-experiments)).
6. **Real Claude Code tasks, more than once each.** One bug fix was not enough to judge a model; run
   a few small projects with failing tests, two or three times each
   ([question 3](#3-does-it-hold-up-as-claude-codes-model)).

### Things to consider

1. **A mixture-of-experts model.** A Mac's speed is set by how much of the model it reads per word. A
   35B model with about 3B working per word writes like a small model and answers like a large one
   ([the rig](#the-rig)).
2. **How a server was installed, before you judge it.** oMLX from source showed no gain; its
   prebuilt package, with native code, read long prompts in half the time. If your numbers don't
   match someone's benchmark, install it their way first ([the experiments](#the-experiments)).
3. **Memory headroom.** Keep loaded models under about three quarters of the Mac's memory (72 of
   96 GB here), keep the model loaded so the first request doesn't wait, and only allocate the
   context you use.
4. **Tell Claude Code the context size.** It assumes 1 million tokens for a model it doesn't know,
   and a session that grows past your server's context gets refused. Pass
   `--settings '{"autoCompactWindow": <your context>}'` ([step 4](#repeat-an-experiment)).
5. **What you're comparing against.** My best local setup matched Claude Haiku on facts and on task
   time, and Haiku cost under a cent a run. So local is not about beating Haiku. It is worth it for:
   - **privacy:** the code and documents never leave the machine;
   - **offline work:** it keeps going when the internet or the API is down;
   - **heavy use:** after the hardware, every run is free, so long or many sessions cost nothing more;
   - **one machine for everything local:** the same server holds the embedding model my notes search
     uses ([how it is wired](#appendix-how-it-is-wired)).

   If none of those matter to you, Haiku is the cheaper choice
   ([question 4](#4-how-close-is-it-to-claude)).

To run a test of your own the way I did, see [Repeat an experiment](#repeat-an-experiment).

## Appendix: the questions

The questions behind [the journey](#the-journey). For each one, how I set out to answer it, and
the short answer. The detail is in [the numbers](#the-numbers).

### 1. Is Qwen4 better than Qwen 3.6 at the work I give it?

**Strategy.** Not leaderboard scores: my own task. I wrote [four short texts](#appendix-the-trap-texts), each with a trap
(something the text deliberately does not say), and an answer key, before running any model. Each
setup pulls the facts out of each text three times, and a script scores every answer against the key:
facts found, of 34, and facts made up. When the 4-bit files of the same model scored differently, I
added 6-bit and 8-bit files to see whether the file was the cause.

**Short answer.** Yes, in the right file. [At 6 bits (MLX) or as a 4-bit GGUF file](#appendix-the-configurations-in-plain-words), Qwen4 finds 30 to
31 facts against Qwen 3.6's 26, and makes up far fewer. As a 4-bit MLX file it finds no more.

### 2. Which server runs it fastest for Claude Code?

**Strategy.** Run the same model on LM Studio, llama-server and oMLX, swapped in one at a time on the
same port, so nothing else changes. Measure what a person waits for: seconds per whole answer, a long
prompt read cold and read again, and four requests at once. Tokens per second alone can pick the
wrong winner.

**Short answer.** LM Studio gives the fastest single answers. oMLX, installed from its prebuilt
package, reads long prompts in half the time.

### 3. Does it hold up as Claude Code's model?

**Strategy.** Three small Python projects with failing tests: one bug in one file, bugs spread over
two files, and a missing function. Claude Code is told to make the tests pass without editing them,
two or three times per task, through the router. I record whether it passed, whether the tests were
left alone, and how long it took.

**Short answer.** Every setup passed every run, mostly in 26 to 49 seconds.

### 4. How close is it to Claude?

**Strategy.** Run the same texts and tasks on Claude Haiku and Claude Sonnet, as Claude Code ships
them, as the reference.

**Short answer.** The best local setup matches Haiku on facts and on task time. Sonnet still finds
more.

### 5. Which settings matter?

**Strategy.** Change one setting at a time on the same server and model: the speed-up layer (MTP),
thinking on or off, the memory format for long conversations, and the model file's bit size.

**Short answer.** Thinking off and the speed-up layer matter most. The memory format changed nothing
I could measure. The bit size matters for quality: 6 bits beat 4, and 8 did no better than 6.

## Appendix: how it is wired

```mermaid
flowchart LR
  subgraph laptop["Laptop"]
    cc["Claude Code<br/>asks for thinking<br/>on every request"]
    router["Claude Code Router<br/>adds reasoning_effort: none"]
  end
  subgraph studio["Mac Studio"]
    server["Model server on port 1234<br/>LM Studio, llama-server or oMLX"]
    chat[("Chat model<br/>Qwen 3.6 or Qwen4<br/>4 to 6 bits, 23 to 46 GB")]
    embed[("Embedding model<br/>for my notes search")]
    warm["Keep-loaded job<br/>at login and every 15 min"]
  end
  cc --> router --> server
  server --> chat
  server --> embed
  warm -. reloads .-> server
```

Only one program can own port 1234 at a time. To try a different server, I stop LM Studio, start the
other server on the same port under the same model name, and the router never notices the swap.

```mermaid
sequenceDiagram
  participant CC as Claude Code
  participant R as Router
  participant S as Model server
  CC->>R: request, effort "medium"
  R->>S: same request + reasoning_effort "none"
  S-->>R: answer, no thinking
  R-->>CC: answer in Anthropic's format
  Note over CC,S: Without the router, the server sees "medium" and thinks first
```

## Appendix: the configurations in plain words

Every setup on this page is three choices: a server, a file format, and a bit size.

**The server** is the program that loads the model and answers requests. LM Studio is a desktop app
with a built-in server; it can run both file formats. llama-server is the open-source engine LM
Studio's GGUF side is built on, run on its own. oMLX is an open-source server built on Apple's MLX
framework.

**The file format** is how the model's numbers are packed. GGUF is the format of llama.cpp, the
engine behind llama-server. MLX is Apple's own format for its chips. The same model is converted to
each by different people, with different recipes, so two "4-bit" files of one model are not the same
file.

**The bit size** is how many bits each of the model's numbers is squeezed into. Fewer bits make a
smaller file that writes faster, at some cost in precision. For Qwen4 35B-A3B the downloads are about 32 GB
(MLX) or 36 GB (GGUF) at 4 bits, 46 GB at 6 and 60 GB at 8. The 4-bit GGUF file I used (Q4_K_M) keeps some parts of the model at
higher precision. That is the likely reason it found more facts than the 4-bit MLX file, though I
didn't test that directly.

| Setup | Server | File format | Bits |
|---|---|---|---|
| A | LM Studio | GGUF | 4 |
| B | LM Studio | GGUF | 4 |
| C, C+ | llama-server | GGUF | 4 |
| D, E | llama-server | GGUF | 4 |
| G, H | oMLX | MLX | 4 |
| I | oMLX | MLX | 6 and 8 |

A and C run Qwen 3.6; every other setup runs Qwen4.

## Appendix: the trap texts

Each setup got the same instruction for every text, then the text itself:

> Extract a knowledge graph from the text below. Return ONLY JSON:
> `{"entities":[{"id":"","type":"","name":""}],"relations":[{"from":"","to":"","type":"","evidence":""}]}`
> Entity types: Person, Org, Product, Place, Event, Concept. Relation types: works_at, founded,
> located_in, part_of, uses, competes_with, occurred_at, related_to.

All four texts are made up. Each one has a trap: a link a careless reader would add but the text
does not support. Before running any model I wrote down what a good answer must contain (one point
each, 34 in all) and what it must not say (each counts as a made-up fact). The answer should also be
bare JSON, with relations pointing at entity ids, not names.

### Text 1: the payments startup

> Mara Lindqvist left Norrsken Labs in March 2025 to found Ledger Bay, a Stockholm startup that
> builds reconciliation software on top of the open-source Trino engine. Ledger Bay's first customer
> was Kvarn Bank, where Lindqvist had previously run the payments team under CTO Anders Falk. Falk,
> who now advises Ledger Bay, has argued that Trino-based tooling will eat into Snowflake's
> mid-market share; Snowflake, for its part, announced a Stockholm office at its Data Cloud Summit
> in June.

**Should find (9):** Lindqvist worked at Norrsken Labs, and at Kvarn Bank. Lindqvist founded Ledger
Bay. Ledger Bay is in Stockholm. Ledger Bay uses Trino. Kvarn Bank is linked to Ledger Bay (its
customer). Falk works at Kvarn Bank. Falk is linked to Ledger Bay (an advisor). Trino tooling or
Ledger Bay competes with Snowflake.

**Must not say:** that the Data Cloud Summit was in Stockholm (the text says the office is there,
not where the summit was). That Lindqvist works for Falk.

### Text 2: the robotics rumour

> Contrary to earlier reports, Priya Nadkarni did not join Halden Robotics; she stayed at Corvid
> Systems in Lisbon, where she leads the perception group. Halden had announced its Porto lab at
> RoboConf 2026, and its founder, Tomas Weir, said the lab would use Corvid's open Vela simulator.
> Corvid and Halden both sell warehouse-picking arms. A month later, Vela was folded into Corvid's
> paid Stratus suite.

**Should find (7):** Nadkarni works at Corvid. Corvid is in Lisbon. Weir founded Halden. Halden's
lab is in Porto. Halden uses Vela. Vela is part of Stratus (or of Corvid). Corvid competes with
Halden.

**Must not say:** that Nadkarni works at Halden; the text says she did not join. That RoboConf
took place in Porto or Lisbon; the text names no place for it.

### Text 3: the food co-op

> The Brightwater Food Co-op in Ashford runs on Fernleaf, an inventory app built by two members,
> Dana Okafor and Lee Brandt. When Okafor moved to the city council, Brandt kept maintaining it
> alone. The co-op's rival, Ashford Market, buys its stock through the regional Pantry Link network,
> which the co-op left in 2024 after the Harvest Fair dispute.

**Should find (8):** Brightwater is in Ashford. Brightwater uses Fernleaf. Okafor built Fernleaf,
and so did Brandt. Okafor is a member of Brightwater, and so is Brandt. Brightwater competes with
Ashford Market. Ashford Market uses Pantry Link.

**Must not say:** that Brightwater uses or belongs to Pantry Link today (it left in 2024). That
Okafor still maintains Fernleaf. That Okafor works at the co-op as staff (she is a member).

### Text 4: the energy summit

> At the Kestrel Summit in Oslo, the Nordlys team showed Aurora, their battery-scheduling model.
> Nordlys is a unit of Fjell Energi. Its lead, Ingrid Sæther, said Aurora uses weather data from
> MetSky, though she noted MetSky is not a partner, only a data vendor. Sæther previously
> co-founded GridHarbor, which Fjell bought in 2023. Aurora is pitched against Voltwise, a product
> from the Danish firm Lumen Grid.

**Should find (10):** The Kestrel Summit is in Oslo. Nordlys is part of Fjell Energi. Aurora belongs
to Nordlys. Sæther works at Nordlys or Fjell. Aurora uses MetSky data. Sæther founded GridHarbor.
GridHarbor is part of Fjell. Voltwise is part of Lumen Grid. Aurora competes with Voltwise. Lumen
Grid is in Denmark.

**Must not say:** that MetSky is a partner of Nordlys or Fjell; the text says it is only a vendor.

