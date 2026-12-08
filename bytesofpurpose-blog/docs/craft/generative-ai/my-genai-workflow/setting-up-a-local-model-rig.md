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

## How it is wired

```mermaid
flowchart LR
  subgraph laptop["Laptop"]
    cc["Claude Code<br/>asks for thinking<br/>on every request"]
    router["Claude Code Router<br/>adds reasoning_effort: none"]
  end
  subgraph studio["Mac Studio"]
    server["Model server on port 1234<br/>LM Studio, llama-server or oMLX"]
    chat[("Chat model<br/>Qwen 3.6 or Qwen4<br/>4-bit, 20 to 30 GB")]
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

Each test ran in a short window with the everyday setup taken down and put back after:

```mermaid
flowchart TD
  a["Stop the keep-loaded job<br/>unload models, stop LM Studio's server"] --> b["Start the candidate server<br/>on port 1234, under the router's model name"]
  b --> c["Run the speed script<br/>answers, long prompt, four at once"]
  c --> d["Run the extraction texts<br/>and one Claude Code bug fix"]
  d --> e["Stop the candidate by its real process name<br/>check port 1234 is free"]
  e --> f["Start LM Studio's server<br/>reload both models, restart the job"]
  c -. "watch: memory over 60 GB,<br/>errors, stalls" .-> w["Stop early"]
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


How the experiments branched from each other:

```mermaid
flowchart LR
  A["A. LM Studio<br/>Qwen 3.6"] --> C["C. llama-server<br/>Qwen 3.6"] --> Cp["C+. add the<br/>speed-up layer"]
  A --> B["B. LM Studio<br/>Qwen4"] --> D["D. llama-server<br/>Qwen4, old layer"] --> E["E. updated<br/>speed-up file"]
  B --> G["G. oMLX from source<br/>Qwen4"] --> H["H. oMLX prebuilt<br/>native code on"]
  H --> H2["H + 8-bit memory<br/>+ speed-up layer:<br/>no change"]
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
ANTHROPIC_BASE_URL=http://<mac>:1234 ANTHROPIC_AUTH_TOKEN=<key> claude --model my-local-model
```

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
   file on llama-server and 26.5 as an MLX file on oMLX.
5. **Local is not Claude.** The best local setup found 30 of 34 facts; Sonnet found 34. Haiku fixed
   the bug faster than any local setup, for a third of a cent.

## What I'd test next

- More real Claude Code tasks on Qwen4 + oMLX: one bug fix is not enough to call agent speed.
- An 8-bit MLX version of Qwen4, to see if oMLX can keep its speed and match the GGUF file's quality.
