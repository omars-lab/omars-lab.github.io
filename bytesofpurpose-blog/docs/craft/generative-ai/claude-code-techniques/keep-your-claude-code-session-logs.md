---
title: 'Tip: Keep Your Claude Code Session Logs'
description: 'Claude Code deletes each session log after 30 days. What a log holds, why it is worth keeping, and one setting plus a backup to keep it.'
slug: /generative-ai/claude-code-techniques/keep-your-claude-code-session-logs
kind: technique
usefulness: 4 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 6.4
authors: [oeid]
tags: [claude-code, ai, productivity, analytics]
image: /img/claude-code/keep-your-claude-code-session-logs.png
draft: false
questions:
  - How long does Claude Code keep my session history?
  - What is inside a Claude Code session log?
  - How do I stop Claude Code from deleting old sessions?
---

## What I observed

Do you use Claude Code most days? If so, this page is for you.

Every session you run is saved as a file on your machine. Claude Code deletes that file **30 days
after it was last used**, and it does it quietly: no message, the session just stops showing up in
`/resume`.

I raised that limit early and copy the files to a backup. Today **250 of my 389 sessions are more than 30 days
old**. On the default setting, all 250 would be gone, and so would the
history behind every number I've worked out about my own Claude Code use.

## The technique

**Keep your session logs: raise the age limit in `settings.json`, and copy the logs somewhere safe
on a schedule.** A log is the only full record of what you and Claude did in a session. Once it's
kept, you can go back to it, quote it and count things in it months later.

## What a session log holds

Each session is one file at `~/.claude/projects/<project>/<session-id>.jsonl`, where `<project>` is
your working folder's path with every character that isn't a letter or a digit turned into `-`
([where transcripts are stored](https://code.claude.com/docs/en/sessions#where-transcripts-are-stored)).
It is plain text, one JSON object per line. Per the
[docs on the `.claude` folder](https://code.claude.com/docs/en/claude-directory#application-data),
it holds:

- **Your messages and Claude's replies**, each with a timestamp.
- **Every tool call and its result**: the command Claude ran and what it printed, the file it read
  and what was in it, the edit it made.
- **What Claude Code sent the model** along with your messages: the system prompt, the tool
  definitions, the request settings and the `CLAUDE.md` files it loaded.
- **The summary written when a long session is compacted.** When the conversation gets too long,
  Claude Code replaces it with a summary in Claude's working memory. The log keeps the summary, and
  a resumed session opens at a "Conversation compacted" row
  ([what a resumed session restores](https://code.claude.com/docs/en/sessions#what-a-resumed-session-restores)).

Next to the file, a folder with the same name holds the logs of any subagents the session started
and any tool output too large to keep inline. They are deleted along with the session.

### A made-up sample

Here is what a short session looks like, written by hand for this page. It is trimmed: a real log
has many more fields on each line, and the exact shape is internal to Claude Code and changes
between versions, so treat this as a sketch, not a format to parse. The project, the person and the
session are all invented.

```json
{"type":"user","timestamp":"2026-03-02T09:14:05Z","sessionId":"sample-0001","cwd":"/Users/you/code/tiny-dates","message":{"role":"user","content":"The leap year test fails. Can you find out why?"}}
{"type":"assistant","timestamp":"2026-03-02T09:14:09Z","message":{"role":"assistant","content":[{"type":"text","text":"I'll run that test first."},{"type":"tool_use","id":"tool_1","name":"Bash","input":{"command":"npm test -- leap"}}],"usage":{"input_tokens":8,"output_tokens":41,"cache_read_input_tokens":18250}}}
{"type":"user","timestamp":"2026-03-02T09:14:15Z","message":{"role":"user","content":[{"type":"tool_result","tool_use_id":"tool_1","content":"FAIL leap.test.js: isLeap(1900) expected false, got true"}]}}
{"type":"assistant","timestamp":"2026-03-02T09:14:31Z","message":{"role":"assistant","content":[{"type":"text","text":"isLeap checks year % 4 only. Years divisible by 100 are not leap years unless they are divisible by 400. I'll fix that."},{"type":"tool_use","id":"tool_2","name":"Edit","input":{"file_path":"src/leap.js","old_string":"return year % 4 === 0","new_string":"return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)"}}]}}
{"type":"user","timestamp":"2026-03-02T09:16:02Z","message":{"role":"user","content":"Good. Add a rule to CLAUDE.md: always test 1900 and 2000 when touching date code."}}
{"type":"system","subtype":"compact_boundary","timestamp":"2026-03-02T11:40:00Z","content":"Conversation compacted"}
{"type":"user","isCompactSummary":true,"timestamp":"2026-03-02T11:40:00Z","message":{"role":"user","content":"Summary so far: fixed isLeap for century years, added a CLAUDE.md rule to test 1900 and 2000, now working on month lengths."}}
```

Read top to bottom, that is the whole story of the session: what you asked, what Claude ran, what
the test printed, the fix, the moment you made it a rule, and the summary Claude carried on with
after the conversation was compacted.

### The questions Claude asks you, and your answers {#questions-claude-asks}

When Claude stops to ask you something with its question box (the `AskUserQuestion` tool), the
log keeps the whole exchange: the question, every option it offered with its description, and
the answer you picked or typed. It is two lines, joined by the tool call's id. Again made up and
trimmed:

```json
{"type":"assistant","message":{"role":"assistant","content":[{"type":"tool_use","id":"tool_7","name":"AskUserQuestion","input":{"questions":[{"question":"Which date library should the tests use?","header":"Library","multiSelect":false,"options":[{"label":"Keep the built-in Date (Recommended)","description":"No new dependency; the tests stay as they are."},{"label":"Add a date library","description":"Easier time zones; one more dependency to keep up."}]}]}}]}}
{"type":"user","message":{"role":"user","content":[{"type":"tool_result","tool_use_id":"tool_7","content":"User has answered your questions: \"Which date library should the tests use?\"=\"Keep the built-in Date (Recommended)\"."}]},"toolUseResult":{"questions":[{"question":"Which date library should the tests use?","header":"Library","options":["…"]}],"answers":{"Which date library should the tests use?":"Keep the built-in Date (Recommended)"}}}
```

A question you close without answering is kept too, with "(No answer provided)" as its result.

To list every answer you have given, one line per question box:

```bash
jq -c 'select((.toolUseResult|type)=="object" and .toolUseResult.answers) | .toolUseResult.answers' ~/.claude/projects/*/*.jsonl
```

I ran a short script over my own logs on my personal laptop, counting only. From June to
December 2026, Claude asked me 4,238 questions this way, across 177 sessions. On the 2,592 where
it marked one option as recommended, I picked that option 2,000 times (77%) and typed my own
answer 267 times (10%). So the log is also a record of the decisions you made, and of how often
you just went with Claude's pick.

## Why keep them

- **Re-read what was decided.** A month later, "why does this check exist?" has an answer in the
  log: the failing test, the reasoning, the exact words you used.
- **Cite the moment a rule was written.** When a line in your `CLAUDE.md` is questioned, you can
  point at the session and the line where it came from, instead of a memory of it.
- **Measure your own usage.** Each reply records its tokens, so the logs can tell you how long you
  pause between turns, what each session cost and which tools ran. My
  [prompt cache tip](/craft/generative-ai/claude-code-techniques/picking-the-prompt-cache-time-limit)
  came from counting exactly that, across every session I'd kept.

## Set it up

### 1. Raise the age limit

Add `cleanupPeriodDays` to `~/.claude/settings.json`. The default is **30 days**, the lowest value
is 1, and `0` is rejected. The docs suggest a large number such as `3650` (about ten years) for long
retention ([`cleanupPeriodDays`](https://code.claude.com/docs/en/settings-reference#cleanupperioddays)):

```json title="~/.claude/settings.json"
{
  "cleanupPeriodDays": 3650
}
```

Claude Code runs the cleanup in the background after a session starts, so set this before your
oldest session crosses the line. Sessions you started or last continued in Claude Desktop or Cowork
follow their own rule: they are kept at any age unless you set
[`desktopSessionCleanupPeriodDays`](https://code.claude.com/docs/en/settings-reference#desktopsessioncleanupperioddays).

### 2. Copy the logs somewhere safe

The setting protects you from the cleanup, not from a lost laptop. Copy the folder to a backup
drive or another machine on a schedule:

```bash
rsync -a ~/.claude/projects/ /Volumes/Backup/claude-projects/
```

Leave out `--delete`. Without it, a file that disappears from `~/.claude/projects` stays in the
backup, which is the point. To run it every hour, add a line with `crontab -e`:

```text
0 * * * * rsync -a ~/.claude/projects/ /Volumes/Backup/claude-projects/
```

If you'd rather copy each session the moment it ends, a `SessionEnd`
[hook](https://code.claude.com/docs/en/hooks) receives the session's `transcript_path` and can copy
that one file.

### 3. Keep the backup private

The logs are **not encrypted**. Anything a tool read or printed is in them: if Claude read a `.env`
file, its values are in the log
([plaintext storage](https://code.claude.com/docs/en/claude-directory#plaintext-storage)). Back them
up to a drive or a machine only you can reach, never to a public repo or a shared folder.

## What it looks like

![Make the most out of Claude Code session logs: keep them (cleanupPeriodDays 3650 in settings.json), back them up (rsync of ~/.claude/projects), and mine them (token and API cost totals, reopening sessions after a reboot, checking whether a hook changed anything, a weekly retro)](/img/claude-code/keep-your-claude-code-session-logs.png)

Three steps: one line in `settings.json` keeps them, a backup copies them somewhere safe, and the rest is what you can do with them once they're kept. Everything else on this page depends on the files still being there.

## Reading an old session back

You don't need to parse the file to use it. `claude --resume` opens an old session as long as its
file is still there, and you can ask a stored session a question without opening it
([access conversations from scripts](https://code.claude.com/docs/en/sessions#access-conversations-from-scripts)):

```bash
claude -p --resume <session-id> "what did we decide about the leap year check?"
```

For a readable copy, run `/export` inside the session.

## More things to do with them

### What I built on them

- **A usage report.** A script reads every session and adds up tokens, cost at API prices, models,
  skills and subagents. To date I've used 111 billion tokens, worth about $70,000 in API fees. My
  [prompt cache tip](/craft/generative-ai/claude-code-techniques/picking-the-prompt-cache-time-limit)
  came from the same files.
- **A session finder.** A skill that finds, filters and sorts sessions by cost, length, model or
  cache setting, and works out what a session would have cost with a longer prompt cache.
- **A hook check.** A script that counts how often each hook fired and whether Claude did anything
  about it. It showed me that one reminder had fired 478 times and reached Claude none of them
  ([the story](/craft/generative-ai/claude-code-techniques/keeping-docs-current-without-asking#a-reminder-claude-never-saw)).
- **Retros.** Skills read the week's sessions and point out what kept going wrong, so the fix goes
  into a rule or a skill instead of my memory.
- **`claude-restore`.** After a reboot, it finds the sessions I had open and reopens them in iTerm,
  one tab per session, or a repo's sessions split into panes, each already resumed.

### What others built

A lot of people have built on the same files. One thing to know first: Anthropic says the format
[changes between versions](https://code.claude.com/docs/en/sessions#access-conversations-from-scripts),
so any tool that reads the files directly can break after an update. The stable ways in are
`/export`, `claude -p --output-format json`, and the `transcript_path` a hook is given.

#### Keep them

- [Don't let Claude Code delete your session logs](https://simonwillison.net/2025/Oct/22/claude-code-logs/),
  Simon Willison. The post that made many people notice the 30-day cleanup. He sets
  `"cleanupPeriodDays": 99999` and found 379 MB of logs worth keeping.
- [Claude Code deletes your old session logs after 30 days by default](https://brycewatson.com/blog/28-claude-code-deletes-old-logs),
  Bryce Watson. He sets 3650 days and points out two traps: a company's managed settings win over
  yours, and logs already swept are gone for good.
- [Anatomy of a Claude Code session](https://frederick-douglas-pearce.github.io/blog/2026/anatomy-of-a-claude-code-session/),
  Frederick Douglas Pearce. A walk through one file, line type by line type, with a `jq` command for
  its token counts. 45% of his 556 files were already older than 30 days. He also warns that a log
  holds any secret a tool read, which is why the backup must stay private.
- [What gets cleaned up](https://code.claude.com/docs/en/claude-directory#application-data),
  Anthropic. The official list: the default is 30 days, the minimum is 1, and `0` is refused.

#### Read and share them

- [claude-code-transcripts](https://github.com/simonw/claude-code-transcripts), Simon Willison
  ([launch post](https://simonwillison.net/2025/Dec/25/claude-code-transcripts/)). Run
  `uvx claude-code-transcripts` and pick a session; it writes it as paged HTML, with each prompt,
  reply and tool call laid out to read. `--gist` publishes it as a link you can share, and `all`
  builds an archive of every session. (Its `web` command, for Claude Code on the web, is broken for
  now; the local ones work.)
- [Claude Code Timeline Viewer](https://tools.simonwillison.net/claude-code-timeline), Simon
  Willison ([post](https://simonwillison.net/2025/Dec/17/claude-code-timeline/)). Drop a session
  file onto the page and scroll it as a timeline you can filter and search. Nothing is uploaded.
- [claude-code-log](https://github.com/daaain/claude-code-log), daaain. Turns everything under
  `~/.claude/projects/` into HTML or Markdown pages with an index per project, plus a terminal
  browser that can resume a session and a local search server.

- [claude-replay](https://github.com/es617/claude-replay), es617. `npx claude-replay <session> -o replay.html`
  makes one self-contained HTML file that plays the session back, with tool calls and thinking you
  can fold open. It hides keys and tokens by default, so it's a good way to share a session.
- [cc2md](https://github.com/magarcia/cc2md), magarcia. Pick a session and get it as Markdown, with
  switches for thinking and tool calls, ready to paste into a doc or a pull request.

#### Count usage and cost

- [ccusage](https://github.com/ryoppippi/ccusage), ryoppippi. The best-known one: `npx ccusage`
  prints tokens and cost by day, month, session and 5-hour billing window, from the logs on your
  machine. It now reads about 20 other coding tools too.
- [`/usage`](https://code.claude.com/docs/en/costs#track-your-costs), built into Claude Code. A
  breakdown of your use, worked out from the session history on your machine.
- [claude-code-sessions](https://github.com/kmizzi/claude-code-sessions), kmizzi. A local dashboard
  over every session, with tokens and estimated cost per period and per session, and a standup
  summary of what you worked on. A young, one-person project.

- [claude-usage](https://github.com/phuryn/claude-usage), phuryn. The most-starred one I found: a
  local dashboard of tokens, sessions, projects and what it would all cost on the API
  (`claude-usage dashboard`).
- [cc-lens](https://github.com/arindam200/cc-lens), arindam200. `npx cc-lens` opens a dashboard over
  everything in `~/.claude/`: session replay, cost, tools per project, an activity calendar and a
  yearly "Wrapped" card.
- [quackie_stack](https://duckdb.org/community_extensions/extensions/quackie_stack), teaguesterling.
  A DuckDB extension that reads every session file as SQL tables (messages, sessions, tool calls),
  so any question about your usage becomes a query.

#### Find and resume sessions

- [The session picker](https://code.claude.com/docs/en/sessions#use-the-session-picker), built in.
  `claude --resume` lists this project's sessions; `Ctrl+A` shows every project's.
- [ccsession](https://github.com/sorafujitani/ccsession), sorafujitani. One fuzzy-search picker over
  every project's sessions, with a preview, that resumes the one you pick in its own folder.
- [Omnilogue](https://github.com/jhlee0409/claude-code-history-viewer) (formerly Claude Code History
  Viewer), jhlee0409. A desktop app for macOS, Windows and Linux to browse and search your whole
  history offline, tool calls and edits included.

- [ccsessions](https://github.com/miskiewiczm/ccsessions), miskiewiczm. A terminal app that lists
  sessions with previews and token counts, resumes one with a key, and exports a live Markdown copy
  of a session while it runs.
- [resesh](https://github.com/miyago9267/resesh), miyago9267. A fast picker that filters by folder,
  date or words in the first prompt, and covers Codex sessions too.

#### Search them

These turn your old sessions into a memory Claude can search while it works, so "how did we fix
this last time?" gets an answer from your own history.

- [claude-historian-mcp](https://github.com/vvkmnn/claude-historian-mcp), vvkmnn. An MCP server that
  gives Claude a search tool over past conversations, files, errors and plans, with no index to
  keep up to date.
- [claudex](https://github.com/kunwar-shah/claudex), kunwar-shah. Indexes every session for
  full-text search, as MCP tools for Claude and as a web page for you.
- [claude-conversation-search-mcp](https://github.com/ticpu/claude-conversation-search-mcp), ticpu.
  A fast full-text index that skips the bulky tool output, usable from the command line or by
  Claude mid-session.

#### Learn from them

- [`/insights`](https://code.claude.com/docs/en/costs#analyze-your-usage-patterns), built into
  Claude Code. Reads up to 200 recent sessions and writes an HTML report on what you work on, where
  things went wrong and what to change. The reports are swept on the same 30-day schedule.
- [Using Claude Code to post-mortem its own mistakes](https://dev.to/amitaile/using-claude-code-to-post-mortem-its-own-mistakes-3ned),
  Amitai Levy. He had Claude read its own logs, count the times he had to redirect it, and turn each
  repeated failure into a rule in his `CLAUDE.md`. The closest thing to my retros.
- [Analyzing Claude Code interaction logs with DuckDB](https://liambx.com/blog/claude-code-log-analysis-with-duckdb),
  Hirotaka Miyagi. Loads a session file into DuckDB and queries it with SQL. He found the commands
  that failed for lack of permission and added them to his allow list.

- [retrospective](https://skills.sh/florianbuetow/claude-code/retrospective), florianbuetow. A Claude
  Code skill that reads your last three months of sessions and reports what worked, where things
  kept failing and how you and Claude work together, then proposes new skills and rules.
- [crune](https://github.com/chigichan24/crune), chigichan24. Builds a dashboard and a map of the
  topics you keep coming back to, then writes `SKILL.md` files from the strongest ones.
- [What /insights told me](https://spin.atomicobject.com/claude-code-insights/), Doug Shipp. What the
  built-in report found in his sessions (guess-and-break loops, first tries that did too much) and
  which of its suggestions he kept.

#### Background reading

- [Claude Code logs guide](https://www.dash0.com/guides/claude-code-logs), Ayooluwa Isaiah, Dash0.
  Where the files are, how long they're kept, and how they sit next to Claude Code's OpenTelemetry
  events.
- [Parsing Claude Code's JSONL](https://dev.to/tznthou/parsing-claude-codes-jsonl-patterns-for-a-schema-that-keeps-moving-2dcj),
  tznthou. Advice for writing your own reader for a format that keeps changing: skip bad lines, keep
  unknown records, and count each reply's tokens once.

## Why it works

- **The cleanup is silent.** Nothing tells you a session is gone until you go looking for it.
- **One setting changes the default for every project.** It goes in your user settings once.
- **A backup that never deletes** keeps a session even after the machine it ran on is gone.

## Related

- [Tip: Ask Claude to Optimize Your Cache TTL](/craft/generative-ai/claude-code-techniques/picking-the-prompt-cache-time-limit):
  one thing you can measure once your logs are kept.
- Docs I read for this page:
  [Explore the .claude directory](https://code.claude.com/docs/en/claude-directory),
  [Manage sessions](https://code.claude.com/docs/en/sessions),
  [All settings](https://code.claude.com/docs/en/settings-reference),
  [Data usage](https://code.claude.com/docs/en/data-usage),
  [Hooks reference](https://code.claude.com/docs/en/hooks).
- This page goes with my Claude Code tips on LinkedIn.
