---
title: 'Comment on the Page Instead of Pasting Screenshots'
description: 'Leave feedback right on the element of a local page, and let a Claude Code monitor wake the session to fix it, commit and reply.'
slug: /generative-ai/claude-code-techniques/stop-pasting-screenshots-comment-on-the-page
kind: technique
usefulness: 3 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 15.55
authors: [oeid]
tags: [claude-code, ai, productivity, monitors, feedback]
image: /img/claude-code/stop-pasting-screenshots-comment-on-the-page.png
draft: true
questions:
  - How do I stop pasting screenshots into Claude to say what's wrong with a page?
  - What is a Claude Code monitor, and what can it watch?
---

## The screenshot habit

I build a lot of small local pages with Claude Code: a hub for planning posts, a blog preview, a few
dashboards. For a long time my feedback loop was a screenshot. I'd see something off, take a
screenshot, paste it into the terminal and try to say which part I meant. "The row of filters at the
top." "No, the other one." Then an arrow drawn on the screenshot.

Claude artifacts already work better than that. You comment on the artifact, and a session watching
it acts on the comment. I wanted the same for the pages I run on localhost.

## The technique

Give your pages a comment button, leave the feedback on the element itself, and have Claude watch the
comments with a **monitor**. Every new comment wakes the session. Claude reads it, makes the fix,
commits, replies on the thread and closes it. I never switch to the terminal.

## What a monitor is

Monitor is a Claude Code tool. The official reference says it "runs a command in the background and
feeds each output line back to Claude, so it can react to log entries, file changes, or polled status
mid-conversation" ([Tools reference: Monitor tool](https://code.claude.com/docs/en/tools-reference#monitor-tool)).
So any script that prints one line per event becomes a way to reach a session that is already
running, with all its context.

Two limits matter. **Each watch ends after 5 minutes by default, and 30 minutes at most.** At the
deadline Claude gets a notice and can start the watch again (same page). Monitor shipped in
**v2.1.98, in April 2026** ([Week 15 what's new](https://code.claude.com/docs/en/whats-new/2026-w15)).

## How my setup works

There are three pieces.

1. **A comment button on any localhost page.** I click an element, type a comment, and save. The
   comment is saved as a thread file in the repo. The file holds the element it's on, a picture of
   that element, and the source file and line behind it.
2. **A watcher.** A small script prints one line for each new comment. Claude runs it under Monitor,
   so each line wakes the session.
3. **A routine for what to do with a line.** Read the thread, look at the picture, open the code at
   that line, make the fix, commit, reply on the thread, and close it only once the fix is committed.

## What it looks like

<figure style={{maxWidth: '480px', margin: '0 auto 1.5rem'}}>
  <img src="/img/claude-code/stop-pasting-screenshots-comment-on-the-page.png" alt="Three steps: I leave a comment on the filter bar of my local hub asking 'any inspiration we can draw from menu bar components?'; a Claude Code monitor event prints the new thread with its page, author, source file and line; Claude says it will look at the picture and the code, then reads the comment's picture and the lines of code around it" />
</figure>

I was on the Gallery page of my hub. The row of filters at the top used plain checkboxes, and they
didn't read well. I left one comment on that row: "any inspiration we can draw from menu bar
components?"

The watcher printed this line, and the session woke up:

```text
ev=thread_new page=/#/gallery thread=t_522022 author=omar source=GalleryPage.tsx:1210 msg="any inspiration we can draw from menu bar components?"
```

The line already says which page, which thread and which line of code. Claude read the comment's
picture and the code at that line. Then it turned the Gallery's checkboxes into **filter chips** that
fill in when they're on, committed the change, replied on the thread with an after picture, and
closed it. **About five minutes** passed from my comment to the closed thread.

**Since mid-October I've left 987 comments on local pages across 16 of my repos.** 933 of them came
with their own picture of the element, so those are 933 screenshots I never had to take, and 761 are
already fixed and closed (counted December 17, 2026, from the comment files in each repo).

## What others do with monitors

Most of what people publish about Monitor is about watching a process:

- **Pull requests:** CI results and new review comments. Anthropic's launch note says "Tail a
  training run, babysit a PR's CI, or auto-fix a dev server crash the moment it happens"
  ([Week 15](https://code.claude.com/docs/en/whats-new/2026-w15)). The claudefa.st guide polls the
  GitHub API every 30 seconds and "responds to each new comment as it arrives"
  ([claudefa.st](https://claudefa.st/blog/guide/mechanics/monitor)).
- **Dev servers:** wait for "Ready in", then run the end-to-end tests
  ([wmedia.es](https://wmedia.es/en/tips/claude-code-monitor-tool-event-driven)).
- **Test runs:** Claude starts "diagnosing the error while tests 24 through 47 are still running"
  ([Pilot Shell](https://pilot-shell.com/blog/monitor)).
- **Logs:** a filtered `tail -f` on an app log
  ([wmedia.es](https://wmedia.es/en/tips/claude-code-monitor-tool-event-driven)).

I couldn't find anyone publishing a watcher for comments on their own pages, or on artifacts. The
nearest official route for messages from outside is Channels, an MCP server that sends messages into
a session, and that is a different feature from Monitor
([Plugin components: Channels](https://code.claude.com/docs/en/plugins/components#channels)).

## Pitfalls

- **Buffered pipes.** Without `--line-buffered` on `grep`, "pipe buffering delays events by
  minutes". Pilot Shell calls it the most common mistake ([Pilot Shell](https://pilot-shell.com/blog/monitor)).
- **Filters that only match success.** If the filter only looks for "passed", a crash prints nothing
  and the watch looks fine ([wmedia.es](https://wmedia.es/en/tips/claude-code-monitor-tool-event-driven)).
- **Stderr doesn't wake anyone.** It goes to a file and raises no event, so send errors to stdout if
  you want to hear them (same source).
- **Too many events.** "Monitors that produce too many events are automatically stopped"
  ([Pilot Shell](https://pilot-shell.com/blog/monitor)). Print one line per thing worth a reaction.
- **Old guides.** Some posts from April 2026 describe a 1-hour limit and "persistent" monitors. The
  official page now says 30 minutes at most, so plan to restart the watch.

## Set it up

My version lives in the development-manager plugin in my Claude Code plugin marketplace: one skill
adds the comment button and the watcher to a repo, and another is the routine Claude follows for each
comment. [link to the plugin goes here]

To build your own instead, [Commenting on Your Own Pages](/craft/generative-ai/claude-code-techniques/commenting-on-your-own-pages)
has one prompt that builds all three pieces, and what happened when I tested it in a fresh session.
Then, at the start of each session, ask Claude:

```text
Start the comment watcher with your Monitor tool. For each line it prints,
read the thread and its picture, fix it at the source, commit, reply on the
thread, and close it only once the fix is committed.
```

## Why it works

- **The comment carries the location.** The element, its picture and the line of code beat any
  description I could type.
- **The session is already warm.** The monitor feeds a session that knows the code, so a comment is
  a short message, not a fresh briefing.
- **The thread is the record.** My comment, Claude's reply and the after picture sit on the same
  element, so checking the fix means looking at the same spot.

## Related

- [Commenting on Your Own Pages](/craft/generative-ai/claude-code-techniques/commenting-on-your-own-pages):
  the prompt that builds the comment button, the watcher and the `CLAUDE.md` rules.
- [Two Sessions, One Pull Request](/craft/generative-ai/claude-code-techniques/two-sessions-one-pull-request):
  the other way I use monitors, to let a coding session and a review session talk through a PR.
- This page goes with a post in my "How I Used Claude Today" series on LinkedIn.

## Sources

- [Claude Code tools reference: Monitor tool](https://code.claude.com/docs/en/tools-reference#monitor-tool)
- [Claude Code what's new, week 15 of 2026](https://code.claude.com/docs/en/whats-new/2026-w15)
- [Claude Code plugin components: Channels](https://code.claude.com/docs/en/plugins/components#channels)
- [Pilot Shell: Monitor](https://pilot-shell.com/blog/monitor)
- [wmedia.es: Claude Code Monitor tool](https://wmedia.es/en/tips/claude-code-monitor-tool-event-driven)
- [claudefa.st: Monitor](https://claudefa.st/blog/guide/mechanics/monitor)
