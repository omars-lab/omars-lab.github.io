---
title: 'Two Sessions, One Pull Request'
description: 'One Claude Code session writes the code, another reviews it, and monitors on a shared pull request let them work back and forth without you.'
slug: /generative-ai/claude-code-techniques/two-sessions-one-pull-request
kind: technique
usefulness: 3 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 15.6
authors: [oeid]
tags: [claude-code, ai, productivity, monitors, code-review]
draft: false
questions:
  - How do I get Claude to keep watching something instead of checking once?
  - Can one Claude Code session review another session's pull request without me passing messages?
  - How do I stop an AI review loop from running forever?
---

## It checks once

Ask Claude to keep an eye on something, a CI run or a pull request, and it usually looks once,
reports, and moves on. Nothing brings it back when the thing changes. So I ended up being the one
who checked again, and the one who told it what changed.

## The technique

Have Claude watch it with a **monitor**. Monitor is a Claude Code tool that "runs a command in the
background and feeds each output line back to Claude"
([Tools reference: Monitor tool](https://code.claude.com/docs/en/tools-reference#monitor-tool)). Each
line the command prints wakes the session, so Claude reacts every time something changes, not just
the first time it looks. A watch lasts **5 minutes by default and 30 minutes at most**, and Claude
can start it again when it ends (same page).

## How I use it: two sessions, one pull request

- **The writing session** writes the code, publishes the PR, and monitors the PR for new comments.
  Each comment wakes it. It fixes what it agrees with, pushes, and replies.
- **The review session** monitors the same PR for new revisions. Each push wakes it. It reviews the
  new commits and posts its comments on the PR.

The PR is the meeting point. Each session looks at the other's work and nudges it through the PR, and
I don't touch either session. I come back when it's ready to merge.

## The catch: a review loop never ends on its own

A fresh review almost always finds something new, so "merge when nothing is open" never arrives.
Before I used monitors, two of my sessions ran this same loop by messaging each other directly: one ran
a review script on each push, the other fixed and pushed again. When I audited them, **59% of $2,101 in
review spend went on round 4 and later**.

So the rule now is: **three rounds, then only a security, data-loss or broken-check finding in the
lines the PR changed blocks the merge.** Everything else is accepted with a reason and goes on the
backlog, to ride along with the next change in that area. And a person still merges.

## Across agents

The PR doesn't care who is on the other end. You could write with Claude and review with Codex. I
haven't run that pairing myself, so here is what each side offers.

On the Codex side, a `@codex review` comment on a PR starts a review
([Codex GitHub integration](https://learn.chatgpt.com/docs/third-party/github)). A script can also
start a Codex run with `codex exec`, or continue a saved one with `codex exec resume`
([Codex non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode.md)). So the Codex
end is a script, or a Claude monitor, that runs Codex when a revision lands. Codex has no monitor of
its own.

That gap holds for most coding agents. The test I used: does a line printed by a command you choose
wake a session that is already running? In the survey I did, only Claude Code says yes. "Snippet
only" below means the claim was seen only in a search result summary, not on the page itself.

| Product | Wakes a live session on an event? | How | Doc |
|---|---|---|---|
| Claude Code | Yes | Each line of any command, or each WebSocket message | [Monitor tool](https://code.claude.com/docs/en/tools-reference#monitor-tool) |
| Devin | Partly | Wakes on its own PR's comments and lint failures | [Bot comment settings](https://docs.devin.ai/product-guides/bot-comment-settings.md) |
| Amp | Partly | A thread subscribes to its PR's comments, reviews and CI | [GitHub listeners](https://ampcode.com/news/github-listeners) |
| Aider | Partly | Wakes only on `AI!` or `AI?` comments in repo files | [Watch files](https://aider.chat/docs/usage/watch.html) |
| OpenAI Codex | Partly | The model polls background terminals; scheduled tasks wake a chat on a timer; `@codex` starts a new run | [Scheduled tasks](https://learn.chatgpt.com/docs/automations?surface=app) |
| GitHub Copilot | Partly | Each event or `@copilot` comment starts a new run | [About Copilot automations](https://docs.github.com/copilot/concepts/agents/cloud-agent/about-automations) |
| Cursor (now Grok Build) | Partly | Each PR, CI, Slack or webhook event starts a new run | [Automations](https://docs.grok.com/build/agents-window/cloud-agent/automations.md) |
| Factory | Partly | Each event starts a new run | [Automations](https://docs.factory.com/web/automations) |
| Google Jules | Partly | Schedules; a PR comment starts a new run | [Scheduled tasks](https://jules.google/docs/scheduled-tasks/) |
| Gemini CLI | Partly | The model polls background processes | [Shell tool](https://geminicli.com/docs/tools/shell) |
| Gemini Code Assist | Partly (snippet only) | Each PR or `/gemini` comment starts a new run | [Code Assist on GitHub](https://developers.google.com/gemini-code-assist/docs/use-code-assist-github) |
| Kiro | No | Hooks fire only on the agent's own actions | [Hook types](https://kiro.dev/docs/hooks/types/) |
| Windsurf | No (snippet only) | Hooks fire only on Cascade's own actions | [Cascade hooks](https://docs.windsurf.com/windsurf/cascade/hooks) |

Codex users are asking for it. Issue
[#51272](https://github.com/openai/codex/issues/51272) asks Codex to "watch background commands and
wake up when something happens, even after its turn has ended". Issue
[#13733](https://github.com/openai/codex/issues/13733) says "each write_stdin poll triggers full API
turn with complete history". I read both. I read only the titles of these others:
[#20312](https://github.com/openai/codex/issues/20312) ("native event-driven session wake
primitive"), [#29359](https://github.com/openai/codex/issues/29359),
[#54991](https://github.com/openai/codex/issues/54991),
[#64090](https://github.com/openai/codex/issues/64090) (a polling trap that burned "62.1M tokens")
and [#67711](https://github.com/openai/codex/issues/67711) ("scheduled 88 wakes for hourly work, 81
with nothing due").

## Other uses of monitors

A review loop is only one use. These public projects set up monitors for other things.
Anthropic's own comes first, then companies, then other projects:

| Project | What it watches | What Claude does |
|---|---|---|
| Anthropic's [`m5-onboard` skill](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/cwc-makers/skills/m5-onboard/SKILL.md) | The install on a small M5Stack hardware device | Tells you the moment to press its buttons |
| DataRobot's [`datarobot-gap-analysis` skill](https://github.com/datarobot-oss/datarobot-agent-skills/blob/main/skills/datarobot-gap-analysis/SKILL.md) | A scan that checks if an AI agent is ready for production | Shows you each check as it finishes |
| [Convex plugin](https://github.com/convex/convex-backend-skill/blob/main/monitors/monitors.json) | Your app's Convex logs | Hears about a server error as it happens, and is told to look up the cause and fix the file |
| Redpanda's [`commit-push-pr` skill](https://github.com/redpanda-data/ui-harness/blob/main/commit-push-pr/SKILL.md) | A pull request's CI checks | Reads the logs of a failed check, fixes it and pushes again |
| [MockServer's `build-monitor` skill](https://github.com/mock-server/mockserver-monorepo/blob/master/.opencode/skills/build-monitor/SKILL.md) | The project's Buildkite builds | Finds why a build failed, fixes it and pushes the fix |
| [claude-code-my-workflow](https://github.com/pedrohcgs/claude-code-my-workflow/blob/main/.claude/skills/simulation-study/SKILL.md), a template for academic research | The log of a long simulation | Sees progress and errors as they come in |
| [claudops `dev-server` skill](https://github.com/alexandrbasis/claudops/blob/main/plugins/claudops/skills/dev-server/SKILL.md) | Your dev server's output | Speaks up only when something breaks |

I read how each one is set up. I haven't run them.

Two more ideas from guides: start on the first failing test while the rest are still running
([Pilot Shell](https://pilot-shell.com/blog/monitor)), or wait for a dev server to say "Ready in" and
then run the end-to-end tests ([Wmedia](https://wmedia.es/en/tips/claude-code-monitor-tool-event-driven)).

Filter for failures as well as success. A watch that only looks for "passed" says nothing when the run
crashes.

## Review loops others publish

The closest public setup I found is the **`watch-pr` skill** in the claude-elixir-phoenix plugin. Its
`--codex` mode posts `@codex review` on the PR, a monitor waits for Codex's review, and Claude fixes,
replies and resolves the threads. The person approves and pushes. It **stops after 3 rounds by
default**, because "each round costs cloud quota", or when Codex is clean and CI is green
([watch-pr SKILL.md](https://github.com/oliver-kriska/claude-elixir-phoenix/blob/main/plugins/elixir-phoenix/skills/watch-pr/SKILL.md)).
It pairs Claude with Codex. I couldn't find a published setup where two Claude sessions review each
other through a PR.

Other two-agent loops run locally, not through a PR. Every one has a hard stop:

| Loop | Agents | How it stops |
|---|---|---|
| [watch-pr `--codex`](https://github.com/oliver-kriska/claude-elixir-phoenix/blob/main/plugins/elixir-phoenix/skills/watch-pr/SKILL.md) | Claude and Codex, through a PR | 3 rounds by default, or Codex clean and CI green, or merge, close or time limit |
| [claude-review-loop](https://github.com/hamelsmu/claude-review-loop) | Claude and up to 4 Codex reviewers | One pass: a Stop hook won't let Claude finish until Codex has reviewed. Claude handles what it agrees with, then the session may end |
| [axeldelafosse/loop](https://cdn.jsdelivr.net/gh/axeldelafosse/loop@main/README.md) | Codex and Claude in tmux | A `DONE` promise, or 20 rounds at most, then a draft PR |
| [Nunc's Claude and Codex loop](https://dev.to/nunc/i-made-claude-code-and-codex-argue-about-my-code-until-they-agreed-1pkd) | Claude and Codex | 3 rounds of plan review, 2 at the done gate, then "NOT CONVERGED" |
| [ralph-lisa-loop](https://dev.to/yw1975/after-2-years-of-ai-assisted-coding-i-automated-the-one-thing-that-actually-improved-quality-ai-2njh) | Two agents | Hands the call to a person after 5 rounds without agreement |

Anthropic's `/autofix-pr` is the one-agent version: it "watches CI and review comments and pushes
fixes until it's green" ([Week 15 what's new](https://code.claude.com/docs/en/whats-new/2026-w15)).

## Pitfalls

- **No round cap.** "Unbounded loops sound principled and burn quota"
  ([dev.to/nunc](https://dev.to/nunc/i-made-claude-code-and-codex-argue-about-my-code-until-they-agreed-1pkd)).
  My 59% number is the same lesson.
- **False agreement.** "Two AIs can happily agree on a bad design"
  ([dev.to/yw1975](https://dev.to/yw1975/after-2-years-of-ai-assisted-coding-i-automated-the-one-thing-that-actually-improved-quality-ai-2njh)).
  A person still merges.
- **A silent watcher.** "A silent watcher looks identical to a hung one"
  ([watch-pr SKILL.md](https://github.com/oliver-kriska/claude-elixir-phoenix/blob/main/plugins/elixir-phoenix/skills/watch-pr/SKILL.md)).
  Have the watcher print a line when it starts and when it gives up.
- **Polling too fast.** Poll GitHub every 30 seconds or more, and add `|| true` so one failed call
  doesn't end the watch ([claudefa.st](https://claudefa.st/blog/guide/mechanics/monitor)).
- **Unsafe defaults.** Some loops run the second agent with its sandbox off. claude-review-loop runs
  Codex with `--dangerously-bypass-approvals-and-sandbox` by default
  ([claude-review-loop](https://github.com/hamelsmu/claude-review-loop)), and axeldelafosse/loop
  suggests a VM. Plugin monitors run "with your full user permissions and outside the sandbox"
  ([Plugin components: Monitors](https://code.claude.com/docs/en/plugins/components#monitors)).

## Why it works

- **The PR holds the whole conversation.** Comments, revisions and CI sit in one place both sessions
  can read, and that I can read later.
- **Neither session waits on me.** The monitor wakes each one when the other moves.
- **The round cap makes it end.** Three rounds, then only real blockers stop the merge.

## Related

- [Comment on the Page Instead of Pasting Screenshots](/craft/generative-ai/claude-code-techniques/stop-pasting-screenshots-comment-on-the-page):
  the other way I use monitors, to hear comments I leave on my own pages.
- [Asking Your Sessions to Coordinate](/craft/generative-ai/claude-code-techniques/asking-your-sessions-to-coordinate):
  another way for two sessions to work together.
- This page goes with a post in my "How I Used Claude Today" series on LinkedIn.

## Sources

- [Claude Code tools reference: Monitor tool](https://code.claude.com/docs/en/tools-reference#monitor-tool)
- [Claude Code what's new, week 15 of 2026](https://code.claude.com/docs/en/whats-new/2026-w15)
- [Claude Code plugin components: Monitors](https://code.claude.com/docs/en/plugins/components#monitors)
- [Codex GitHub integration](https://learn.chatgpt.com/docs/third-party/github)
- [Codex non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode.md)
- [Codex scheduled tasks](https://learn.chatgpt.com/docs/automations?surface=app)
- [openai/codex issues #51272](https://github.com/openai/codex/issues/51272) and [#13733](https://github.com/openai/codex/issues/13733)
- [watch-pr skill](https://github.com/oliver-kriska/claude-elixir-phoenix/blob/main/plugins/elixir-phoenix/skills/watch-pr/SKILL.md)
- [claude-review-loop](https://github.com/hamelsmu/claude-review-loop)
- [axeldelafosse/loop](https://cdn.jsdelivr.net/gh/axeldelafosse/loop@main/README.md)
- [Nunc on dev.to](https://dev.to/nunc/i-made-claude-code-and-codex-argue-about-my-code-until-they-agreed-1pkd)
- [ralph-lisa-loop on dev.to](https://dev.to/yw1975/after-2-years-of-ai-assisted-coding-i-automated-the-one-thing-that-actually-improved-quality-ai-2njh)
- [claudefa.st: Monitor](https://claudefa.st/blog/guide/mechanics/monitor)
- [Wmedia: Monitor tool](https://wmedia.es/en/tips/claude-code-monitor-tool-event-driven)
- [Pilot Shell: Monitor](https://pilot-shell.com/blog/monitor)
- The rest of the product docs are linked in the table above.
