---
title: 'Tip: Hand a Job to Another Claude Session and Check the Commit'
description: 'One Claude Code session sends a job to another, which does it in its own git worktree and replies with a commit the sender checks.'
slug: /generative-ai/claude-code-techniques/handing-a-job-to-another-session
kind: technique
usefulness: 3 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 6.42
authors: [oeid]
tags: [claude-code, ai, productivity, sessions, git]
image: /img/claude-code/handing-a-job-to-another-session.png
draft: true
questions:
  - How do I hand a job from one Claude Code session to another?
  - How does one Claude session check work another session did?
---

## What I observed

Do you run more than one Claude Code session at a time? If so, this tip is for you.

A session in the middle of its own job often finds a second one: a small fix, a script to
change, a page to update. If it does that job itself, it drops its own work for a while. If it
asks me, I become the messenger between terminals. And when another session does the job, the
first one is tempted to redo it to be sure.

## The tip

Let one session hand the job to another. It sends three things: **what to do**, **which branch**,
and **what to send back**. The other session does the job in its own git worktree and replies with
the commit. The sender checks that commit instead of redoing the work.

## Explained simply

This builds on [letting your sessions talk to each other](/craft/generative-ai/claude-code-techniques/asking-your-sessions-to-coordinate):
Claude Code sessions on one machine can find each other (`ListAgents`) and send each other a
message (`SendMessage`), which lands in the other session as a new prompt.

Three pieces make the handoff safe:

- **A worktree of its own.** A [git worktree](https://git-scm.com/docs/git-worktree) is a second
  folder of the same repo, on its own branch. The helper edits files there, so it never touches
  the files the sender has open.
- **A commit as the answer.** "Done" is a claim. A commit id is something the sender can open
  with `git show` and run.
- **A check, not a redo.** The sender reads the diff and runs the result once. That is much less
  work than doing the job, and it catches a helper that says done when it isn't.

## What it looks like

To show it without any of my real sessions, I ran a small demo in an empty folder. A tiny repo has
one script, `greet.sh`, that prints "Hello, world". A session named **lead** is told not to do the
job itself. A session named **helper** has a worktree of the repo on a branch called `add-name`.

<figure style={{maxWidth: '900px', margin: '0 auto 1.5rem'}}>
  <img src="/img/claude-code/handing-a-job-to-another-session.png" alt="A tmux window with two Claude Code sessions side by side, lead and helper. Lead sends helper a job by message: make greet.sh take an optional name, commit it on branch add-name, and reply with the commit id. Helper changes the script in its own worktree, commits it and replies with the commit. Lead reads that commit with git show and runs the script once instead of redoing the work." />
</figure>

What happened, second by second:

| Time | Session | What happened |
|---|---|---|
| 0 s | helper | Gets its prompt and waits for a job |
| 5 s | lead | Gets its prompt |
| 8 s | lead → helper | "Please update greet.sh … so it takes an optional name argument … Commit the change on branch add-name, then reply to me with the commit id." |
| 9 to 25 s | helper | Reads `greet.sh`, rewrites it, commits on `add-name` |
| 30 s | helper → lead | "Done: greet.sh now takes an optional name argument. Commit a717e2b on add-name. … I didn't run the script." |
| 31 s | lead | Runs `git show a717e2b`, then `sh helper/greet.sh Ada` once |
| 46 s | lead | "The job is done … `sh helper/greet.sh Ada` printed "Hello, Ada"." |

Lead never opened `greet.sh` to edit it. It read helper's commit and ran it once. Each session sent
one message and got one back. The run took **about 47 seconds** and cost **about 14 cents** for both
sessions together.

## Set it up

There's nothing to install. Messaging between sessions is on by default from Claude Code v2.1.224
(v2.1.234 on native Windows).

1. Make a worktree for the helper, on its own branch:

   ```bash
   git worktree add ../helper -b add-name
   ```

2. Start a session in that folder and name it (`claude --name helper`, or `/rename helper` inside
   it).
3. In the session that has the job, say who to send it to, and ask it to check the commit.

These are the two prompts from the demo, word for word. Change the folders, branch and job to your
own.

For the helper:

```text
You are helper. Your worktree is ./helper, on branch add-name. A session named lead will send
you a job soon; wait for it. Do it only in ./helper, commit it, and reply to lead with what you
changed and the commit id.
```

For the sender:

```text
You are lead. The repo is ./repo, and a session named helper has a worktree of it at ./helper,
on branch add-name. Don't do this job yourself; send it to helper, and say what to do, which
branch to commit on, and what to send back: greet.sh should take an optional name and say
Hello, <name>, defaulting to world; commit on add-name; reply with the commit id. When helper
replies with a commit, check it with git show and run sh helper/greet.sh Ada once, then say
whether the job is done.
```

## Words of caution

- **The helper's "done" is not the check.** In the demo the helper said plainly that it never ran
  the script. The sender's run is what proved it worked.
- **Merging is still yours.** The commit sits on the helper's branch until you, or the sender,
  merge it.
- **It's text only.** A message carries what Claude writes in it, not the conversation. Name the
  files, the branch and what "done" means.
- **It costs usage.** Each message is read and answered like a prompt you typed.

## Why it works

- **The sender stays on its own job.** It spends one message and one check, not the whole job.
- **A commit is proof you can run.** The answer comes back as something to read and test, not a
  summary to trust.
- **Separate worktrees keep the files apart.** Two sessions never edit the same folder at once.

## Related

- [Ask Your Claude Code Sessions to Coordinate](/craft/generative-ai/claude-code-techniques/asking-your-sessions-to-coordinate):
  the messaging this tip is built on.
- [Cross-session messaging](https://code.claude.com/docs/en/cross-session-messaging): the Claude
  Code docs page for `ListAgents` and `SendMessage`.
- [Claude Code Techniques](/craft/generative-ai/claude-code-techniques): the other pages in this set.
- This page goes with a post in my "How I Used Claude Today" series on LinkedIn.
