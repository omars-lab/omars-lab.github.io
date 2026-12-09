---
title: 'Keeping Docs Current Without Asking'
description: 'Three ways to make Claude update the docs without being asked: a hook when the session ends, a hook after each edit, and a docs step in the pull request pipeline. With diagrams, the setup for each, and the numbers from mine.'
slug: /generative-ai/claude-code-techniques/keeping-docs-current-without-asking
kind: technique
usefulness: 4 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 15
authors: [oeid]
tags: [claude-code, ai, productivity, hooks, automation, documentation, ci]
image: /img/claude-code/letting-a-hook-remember-the-check.png
draft: true
questions:
  - How do I get Claude Code to keep my docs up to date without asking?
  - Should a docs hook run when the session ends, after each edit, or in CI?
  - How do I auto-open a docs pull request after a merge?
  - Why does Claude ignore my Stop hook's reminder?
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## The problem

A line in `CLAUDE.md` saying "keep the docs up to date" doesn't keep them up to date. Claude reads it
at the start of a session, and by the end of a long one it's a long way back. Some sessions honour it.
Others finish the feature and stop. You only find out when someone reads a doc that describes last
month's code.

## Possible solutions

The fix is to stop relying on the agent's good intentions and put the docs into the flow of work,
so they get updated whether the session remembers or not. There are three places to do that, and
they catch different things:

| Way | Runs | Sees | Good for | Misses |
|---|---|---|---|---|
| [1. When the session ends](#1-a-hook-when-the-session-ends) | Each time Claude is about to stop | Every file the session changed | Docs that map to files ("this folder's README") | Anything changed outside a Claude session |
| [2. After each edit](#2-a-hook-after-each-edit) | After Claude edits a watched file | That one edit, while Claude still has it in mind | Docs that list things in the code: endpoints, flags, config keys | Changes that only matter together |
| [3. In the pipeline](#3-a-docs-step-in-the-pull-request-pipeline) | After a pull request merges | The whole merged change | Every change, from anyone, agent or human | Nothing gets fixed until after the merge |

I use the first two on every repo, and the third where several people or sessions merge into one
branch. Each one pairs with a skill that says what each doc is for and how it is meant to be
updated, so the agent doesn't just append a line; more on that [below](#pair-each-hook-with-a-skill).

## 1. A hook when the session ends

```mermaid
flowchart TD
  A[Claude is about to stop] --> B{"Stop hook: watched code changed,<br/>but not its docs?"}
  B -- no --> E[Session ends]
  B -- yes --> D["Block once, naming the doc:<br/>'docs/api.md is missing GET /orders/:id'"]
  D --> F[Claude updates the docs, then stops]
```

Claude Code runs a **Stop hook** each time Claude is about to hand back. Mine reads a small map of
"when these files change, these docs should too", lists what changed in the session (`git diff`
plus new files), and, when code changed but its docs didn't, refuses to let the session end and
says which docs to fix.

The map lives in the repo:

```yaml
# .claude/hooks/living-artifacts.yaml
triggers:
  - when_changed: 'src/api/**/*.py'
    remind:
      - 'Add every new or changed endpoint to docs/api.md'
    docs:
      - 'docs/api.md'
  - when_changed: 'src/cli.py'
    remind:
      - 'List every flag in the README'
    docs:
      - 'README.md'
```

And the hook answers in the one shape Claude Code passes on to Claude from a Stop hook:

```python
print(json.dumps({"decision": "block", "reason": "docs/api.md is missing GET /orders/{id}"}))
```

Two details make it safe to leave on:

- **It blocks once.** On the second stop Claude Code sets `stop_hook_active`, and the hook lets the
  session end whatever happened, so it can never loop. It also remembers what it already raised in
  this session, so the same reminder doesn't block every reply after it.
- **It checks again before letting go.** Because a trigger names its docs, the hook can tell on that
  second stop whether the docs really changed, and logs the outcome: `fixed`, or `released` with the
  docs still behind. That log is how you know the hook is doing its job (see
  [Check that it works](#check-that-it-works)).

The engine I use is the `living-artifacts-manager` plugin in my Claude Code plugins (coming to the
public repo); any Stop hook that prints that JSON works the same.

One thing to get right: the hook has to answer in a shape Claude Code hands to Claude. Mine first
didn't; see [the appendix](#a-reminder-claude-never-saw).

Who else does this: [in the appendix](#appendix-others-doing-this).

## 2. A hook after each edit

```mermaid
flowchart TD
  A[Claude edits a watched file] --> B{"PostToolUse hook: a new endpoint,<br/>flag or key missing from the docs?"}
  B -- no --> Z[Carry on]
  B -- yes --> E["Exit 2, naming the gap:<br/>'README.md is missing --json'"]
  E --> F[Claude updates the docs<br/>while the change is fresh]
```

The second way catches the gap at the moment it opens. A **PostToolUse hook** runs after every edit.
When the edited file is one it watches, it reads the file, pulls out the things the docs are meant to
list (routes from the decorators, flags from `add_argument`, config keys from the schema), and
compares them with the doc. A rename of a local variable changes nothing it extracts, so it stays
quiet; a new endpoint does, so it speaks.

```python
# after-edit: exit 2 puts the message in front of Claude
found = gaps(edited_file)   # e.g. ["docs/api.md is missing GET /orders/{id}"]
if found:
    print("The docs are behind the code. Update them before you finish:\n" + "\n".join(found), file=sys.stderr)
    sys.exit(2)
```

It works best for docs that are lists of things in the code, where "is it in the doc" is a lookup.
For prose docs ("how the cache works"), extracting what changed takes judgment; there the hook can
hand the question to a skill instead of answering it itself.

**Name the exact gap.** I had an after-edit hook whose message said an answer "may have changed,
re-read the code". In real sessions Claude acknowledged it and carried on, 15 times out of 15. The
version that says "README.md is missing `--json`" got the docs fixed every time in testing. A message
that names the file and the missing item is a task; a vague one is a suggestion.

Who else does this: [in the appendix](#appendix-others-doing-this).

## 3. A docs step in the pull request pipeline

```mermaid
flowchart TD
  A[Pull request merges to main] --> B{"Docs job: an agent reads the merged diff.<br/>Are the docs behind?"}
  B -- no --> E[Done]
  B -- yes --> F[Agent opens a docs pull request]
  F --> G[A person reviews and merges it]
```

The hooks only see what happens inside a Claude session. A change a person makes by hand, or one
from another tool, never meets them. The third way doesn't care who wrote the change: once a pull
request merges, a job runs an agent over the merged diff, compares it with the docs, and opens a
follow-up pull request with the updates.

In GitHub Actions that's a workflow on `push` to `main` that runs Claude Code headless with a docs
skill, then opens the pull request:

```yaml
# .github/workflows/docs-after-merge.yml
on:
  push:
    branches: [main]
jobs:
  docs:
    if: "!startsWith(github.event.head_commit.message, 'docs(auto)')"   # don't chase our own commits
    runs-on: ubuntu-latest
    permissions: { contents: write, pull-requests: write }
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 2 }
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          prompt: |
            Run the update-docs skill on the change in `git diff HEAD~1`.
            If any doc needs updating, commit with a message starting "docs(auto):"
            on a branch named docs/auto-${{ github.sha }} and open a pull request.
            If nothing needs updating, do nothing.
```

Two choices matter here:

- **A pull request, not a push to main.** The update is a suggestion from an agent that only saw a
  diff. A person merging it keeps a human on what readers will trust.
- **Skip its own commits.** Without the `if:` line, the docs pull request merging would trigger the
  job again.

On my own machine I do the same without CI: Claude Code's Monitor tool watches the pull request and
runs the docs skill in the session once it merges.

Who else does this: [in the appendix](#appendix-others-doing-this).

## Pair each hook with a skill

A hook knows *that* a doc is behind. It doesn't know what the doc is for, who reads it, or how it
should change: a changelog gets a new line at the top, an API reference gets a new row in the right
table, a design doc gets a sentence about why. Left alone, an agent told "update the docs" appends a
paragraph to the end.

So each hook's message points at a skill, and the skill holds, per doc: what it's for, who reads
it, what shape an update takes, and what never goes in it. The hook says "`docs/api.md` is missing
`GET /orders/{id}`, use the update-docs skill"; the skill makes the update look like the rest of the
doc. The same skill serves all three ways, so a doc gets updated the same way whether a hook or the
pipeline asked.

## Check that it works

A hook that runs is not a hook that works. Two checks:

**Test it before you trust it.** Run the same small task with no hook, the current hook and the new
one, and count how often the docs actually got updated. My numbers, two tasks (add an API endpoint,
add a command-line flag) run five times each:

| Hook | Docs updated |
|---|---|
| None | 0 of 10 |
| Plain reminder when the session ends | 0 of 10 |
| Blocking hook when the session ends | 10 of 10 |
| Hook after each edit, naming the gap | 10 of 10 |

The skill that runs this comparison is `ab-test-hooks` in my trim-manager plugin; the quick version
by hand is in
[Testing a Hook in a Throwaway Session](/craft/generative-ai/claude-code-techniques/testing-a-hook-in-a-throwaway-session).

**Have the hook log its own verdict.** Each decision is one line: `blocked`, then `fixed` or
`released`. Count them every few weeks. Many blocks and few fixes means the message isn't moving
Claude, and it's time to reword it or move the check to another of the three places.

## Limits

- **It checks the docs changed, not that they're right.** A hook can tell `docs/api.md` mentions
  the new endpoint; it can't tell the description is correct. Review still matters, which is why the
  pipeline opens a pull request.
- **The map drifts.** Rename a folder and its trigger stops matching. Keep the map in the repo, next
  to the code it watches, and review it when the layout changes.
- **Blocking costs a little.** Each block is one more turn: in my tests about $0.03 a run. Blocking
  only on a real gap, and only once, keeps that small.
- **The hooks only see Claude's sessions.** That's what the pipeline step is for.

## Appendix: common mistakes

### A reminder Claude never saw

My first version of the session-end hook printed its reminder as plain text and exited normally. It
looked like it worked: the reminder showed up in the transcript every time. But Claude Code passes a
hook's plain output to the model only from a few events (a prompt being sent, a session starting),
and Stop isn't one of them ([the hooks reference](https://code.claude.com/docs/en/hooks)). The
reminder was for Claude, and Claude never got it.

| How the hook answers | Who sees it |
|---|---|
| `{"decision": "block", "reason": "…"}`, or exit code 2 with a message on stderr | Claude, which then keeps working |
| `{"systemMessage": "…"}` | You, as a warning; Claude doesn't act on it (for a normal hook; an async hook's goes to Claude on the next turn) |
| Plain text on stdout, exit 0 | Not Claude; at most it lands in the debug log (`claude --debug`) |

**How I found out.** I didn't notice from inside a session; the docs just kept drifting. So I wrote a
small script that reads Claude Code's session logs (the `.jsonl` files under `~/.claude/projects/`)
and, for each time the reminder fired, checks whether Claude edited a doc before I next typed. It
fired 478 times. Claude followed up 0 of them. Zero out of hundreds isn't Claude ignoring a
reminder now and then; it's Claude never seeing it. The hooks reference confirmed why, and the
A/B test [above](#check-that-it-works) confirmed the fix: the same reminder as a block got the docs
updated 10 times out of 10.

The lesson carries to any hook: count what happened after it fired, not just that it fired.

### Comparing against the last commit

A session-end hook that lists what changed with `git diff HEAD` loses anything Claude committed during
the session: once committed, it's no longer a difference from `HEAD`. Compare against where the branch
left `main` (`git merge-base HEAD origin/main`), taken at the session's first check, so committed
work stays in view. [claude-orchestrator #34](https://github.com/StefanosFafalios/claude-orchestrator/issues/34)
hit the same thing; so did mine.

### Matching words instead of commands

If a hook reads the session's log to decide whether something already happened, tie its patterns to
what a tool was asked to do, not to bare words. The log holds more than Claude's actions: the output
of every command, the hook's own earlier messages, and on recent versions the text of your
`CLAUDE.md`. A pattern for a bare script name matched a `git status` listing in one of my sessions
and a line in `CLAUDE.md` in every other one, so the hook believed the work was done and never fired.
Claude Code logs a shell command as `"command":"..."` and a file as `"file_path":"..."`; match on
those, and check against a real log after you update Claude Code. The `git diff` approach above
sidesteps this by reading the repo instead of the log.

## Appendix: others doing this

<Tabs>
<TabItem value="1" label="1. When the session ends">

- [accrete PR #3](https://github.com/adimatiwala/accrete/pull/3): a Stop hook diffs the branch
  against `origin/main` and asks Claude to review `CLAUDE.md` when files it documents changed but it
  didn't; once per change set, quiet when `stop_hook_active` is set.
- [Onyx PR #15555](https://github.com/onyx-dot-app/onyx/pull/15555): at the end of a turn it names
  each component whose code changed but whose feature-map doc didn't, and exits 2 so the agent keeps
  working.
- [claude-orchestrator](https://github.com/StefanosFafalios/claude-orchestrator): blocks once per doc
  per session when a change touches a file a doc owns, and can hand the fix to a cheaper
  doc-updater agent. Its issue #34 is one of the [common mistakes](#comparing-against-the-last-commit).
- [Tallyfy's self-updating SOP](https://tallyfy.com/self-updating-sop-ai-stop-hooks/): the same
  block-on-drift Stop hook, for process documents rather than code docs.

</TabItem>
<TabItem value="2" label="2. After each edit">

Fewer, and simpler. Every example I found decides by which file was
edited; none I found judges whether the edit itself mattered.

- [AY Automate's hook examples, number 7](https://www.ayautomate.com/blog/best-claude-code-hooks):
  maps source folders to doc folders (`app/api/` to `docs/api/`) and writes the note to stderr with
  exit 2, so Claude sees it.
- [Ermesx/dotfiles PR #27](https://github.com/Ermesx/dotfiles/pull/27): an after-edit hook on the
  package list reminds Claude to run a docs-sync agent that rewrites only marked sections of the README.
- [pegboard #147](https://github.com/Akurganow/pegboard/issues/147) (a proposal): a skill that finds
  docs made stale by changed symbols, nudged after a commit, capped at three a session.
- A warning from the same search: [a README check on heyclau.de](https://heyclau.de/entry/hooks/readme-refresh-validator)
  writes its finding to stderr but exits 0, so Claude never sees it. Same mistake as my first one.

</TabItem>
<TabItem value="3" label="3. In the pipeline">

The most common of the three.

- [Doc drift detection in CI](https://understandingdata.com/posts/doc-drift-detection-ci/), James
  Phoenix (crediting Dosu's Taylor Dolezal): on a merge to main, `claude-code-action` reads the diff,
  uses a code-to-doc table in `CLAUDE.md`, and opens a docs pull request. Closest to mine.
- [How Claude reviews our docs every Monday](https://spatie.be/blog/how-claude-reviews-our-docs-every-monday),
  Spatie: weekly rather than per merge; edits only under `docs/`, one draft pull request.
- [Continuous documentation](https://github.github.com/gh-aw/blog/2026-01-13-meet-the-workflows-documentation/),
  GitHub Next: their daily docs updater had 57 of 59 proposed pull requests merged.
- [JetBrains Junie's update-docs action](https://junie.jetbrains.com/docs/update-docs.html): runs on a
  merged pull request, may touch only `README.md` and `docs/`, changes nothing when nothing is behind.
- [Mintlify Autopilot](https://www.mintlify.com/docs/autopilot), as a product: reads each merged diff
  and opens a pull request on the docs, never pushing to the main branch.

</TabItem>
<TabItem value="other" label="Something else">

Ways that don't fit the three above, each confirmed by opening the page:

- [Anthropic's Documentation Sync recipe](https://github.com/anthropics/claude-code-action/blob/main/docs/solutions.md):
  before the merge, not after; `claude-code-action` commits the doc updates to the same pull request.
- [How Mautic pairs Promptless with human review](https://mautic.org/?p=26025): a product that drafts a docs
  pull request when the code pull request opens, and marks it ready on merge. Reviewers caught it
  describing a button that no longer existed.
- [Code-to-Docs](https://developers.redhat.com/articles/2026/04/21/ai-powered-documentation-updates-code-diff-docs-pr-one-comment),
  Red Hat Developer: started by a comment on a pull request, not by the merge.
- [TextCortex's PR documentation generator](https://github.com/marketplace/actions/claude-code-automatic-pr-documentation-generator):
  writes a new page for each merged pull request rather than updating the existing docs.
- [docs-keeper](https://dev.to/dumindu_rathnayake_3fd9fa/your-readme-lies-so-i-built-a-bot-that-opens-a-docs-pr-every-time-you-merge-4gbm):
  a small app that opens a docs pull request about 27 seconds after a merge and never merges it itself.

</TabItem>
</Tabs>

## Related

- [Testing a Hook in a Throwaway Session](/craft/generative-ai/claude-code-techniques/testing-a-hook-in-a-throwaway-session):
  check a hook fires before you rely on it.
- [Running Every CI Check on Your Own Machine](/craft/generative-ai/claude-code-techniques/running-every-ci-check-on-your-own-machine):
  the checks that must pass every time, as opposed to the ones a hook nudges.
- [Claude Code Techniques](/craft/generative-ai/claude-code-techniques): the other pages in this set.
- This page goes with two posts on LinkedIn: a tip on making hooks keep the docs current, and a sign
  of an AI native company, where docs are a stage in the pipeline.
