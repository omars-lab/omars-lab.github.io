---
title: 'Tip: Have a New Claude Session Pull the Work From a Busy One'
description: 'Move open tasks out of a busy Claude Code session into a fresh one, in two steps, so nothing is lost if either session stops halfway.'
slug: /generative-ai/claude-code-techniques/having-a-new-session-pull-the-work
kind: technique
usefulness: 3 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 6.41
authors: [oeid]
tags: [claude-code, ai, productivity, sessions]
image: /img/claude-code/having-a-new-session-pull-the-work.png
draft: true
questions:
  - How do I move work out of a busy Claude Code session into a new one?
  - How do I hand tasks between Claude Code sessions without losing any?
---

## What I observed

One of my Claude Code sessions had been running all day and was holding too many jobs: a PR due
in two days, a hosting hold, a research question, and a list of questions waiting on me.

Starting over in a new session would have meant retyping what the old one knew, and some of it
was only in its head, not on any list.

So I started a fresh session and had it pull the work. The PR merged the same day, and the old
session stayed free to answer my comments. Another handover later moved **15 items** off a busy
session's list for a 3D printing project.

## The tip

Start a new session and have it **pull** the open work from the busy one, in two steps:

1. The new session asks the old one which tasks to take, and what it's carrying that isn't
   written down.
2. It writes each item into its own task list, and **only then** tells the old one to delete its
   copies.

The old session keeps one job. The new one takes the rest.

## Explained simply

This builds on [letting your sessions talk to each other](/craft/generative-ai/claude-code-techniques/asking-your-sessions-to-coordinate):
Claude Code sessions on one machine can find each other (`ListAgents`) and send each other a
message (`SendMessage`), which lands in the other session as a new prompt.

The order of the two steps is the whole trick. At every moment each task is written down in at
least one list:

| Moment | Old session's list | New session's list |
|---|---|---|
| Before | all tasks | empty |
| New one has written them down | all tasks | the tasks it took |
| Old one has deleted its copies | the one job it keeps | the tasks it took |

If either session stops halfway, the worst case is a task written down twice, never a task gone.
Deleting first and writing second would leave a moment where a task lives only in a message.

Asking for "what isn't written down" matters as much. A busy session usually knows things it
never put on its list: a test that fails now and then, a reviewer who wants a second look. A
fresh session can't know to ask about them unless you tell it to.

## What it looks like

To show it without any of my real sessions, I ran a small demo in an empty folder. A session
named **busy** has a task list with four items and keeps only the first. A new session named
**fresh** has an empty list. Here is the whole run:

<figure style={{maxWidth: '900px', margin: '0 auto 1.5rem'}}>
  <img src="/img/claude-code/having-a-new-session-pull-the-work.png" alt="A tmux window with two Claude Code sessions side by side, busy and fresh. Fresh asks busy which tasks it is handing over and what it is carrying that isn't on its list. Busy sends tasks 2 to 4 and a note that the export script's test is flaky. Fresh writes them into its own list and tells busy they are recorded. Only then does busy delete them from its list and reply that just task 1 is left. Each pane ends with sent 2, received 2." />
</figure>

What happened, in order:

| Session | What it did |
|---|---|
| busy | Reads its list and waits, keeping task 1 |
| fresh → busy | "Which of your tasks are you handing to me? … tell me anything you're carrying that isn't on your task list." |
| busy → fresh | Tasks 2 to 4, plus one thing that was only in its head: the export script's test is flaky |
| fresh | Writes the three tasks and the flaky-test note into its own list |
| fresh → busy | "I recorded tasks 2, 3 and 4 … so you can delete them from your list." |
| busy | Deletes tasks 2 to 4, only now |
| busy → fresh | "The only item left on my list is task 1." |

Each session sent two messages and got two back. The run took **about 25 seconds** and cost
**about 12 cents** for both sessions together.

## Set it up

There's nothing to install. Messaging between sessions is on by default from Claude Code v2.1.224
(v2.1.234 on native Windows). Give the new session a name (`claude --name fresh`, or `/rename
fresh` inside it) so the old one can find it.

These are the two prompts from the demo, word for word. Change the file names and task numbers to
your own.

For the busy session:

```text
You are busy, a Claude session that has been running for hours. Your list is tasks-busy.md.
You are keeping only task 1, the print queue; everything else goes to a new session named
fresh. Wait for fresh to message you; when it asks, send it tasks 2 to 4, and also mention one
thing that is only in your head, not on the list: the export script's test is flaky. Delete
items from tasks-busy.md only after fresh says it has recorded them, then tell fresh what is
left on your list.
```

For the new session:

```text
You are fresh, a new Claude session. Your list is tasks-fresh.md. Ask the session named busy
which of its tasks it is handing to you, and whether it is carrying anything that isn't on its
list. Write each item into tasks-fresh.md, then tell busy which ones you recorded so it can
delete them.
```

In real use you won't know what's only in the old session's head, so leave that part as a
question: "send it the tasks you're giving up, and anything you're carrying that isn't on your
list."

## Words of caution

- **It's text only.** A message carries what Claude writes in it, not the conversation. If a task
  needs a file or a branch, the message has to name it.
- **Check the new list before the old one deletes.** The two-step order only helps if the old
  session waits for the "recorded" reply. Say so in its prompt.
- **It costs usage.** Each message is read and answered like a prompt you typed.

## Why it works

- **The busy session gets its focus back.** It keeps one job, so the job with the deadline stops
  waiting behind the others.
- **Nothing is lost if a session stops halfway.** Writing before deleting means every task is
  always on at least one list.
- **The new session asks for what isn't written down.** The things only the old session knew come
  across too.

## Related

- [Ask Your Claude Code Sessions to Coordinate](/craft/generative-ai/claude-code-techniques/asking-your-sessions-to-coordinate):
  the messaging this tip is built on.
- [Cross-session messaging](https://code.claude.com/docs/en/cross-session-messaging): the Claude
  Code docs page for `ListAgents` and `SendMessage`.
- [Claude Code Techniques](/craft/generative-ai/claude-code-techniques): the other pages in this set.
- This page goes with a post in my "How I Used Claude Today" series on LinkedIn.
