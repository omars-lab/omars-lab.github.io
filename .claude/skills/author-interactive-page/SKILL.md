---
name: author-interactive-page
description: Make a custom interactive page for the blog from start to finish, such as the AI Tools Map (a searchable map with columns and groups), a picker, an explorer or a comparison a reader can press and filter. Covers the whole order of work - collect the facts, a mock-up the person comments on, one data file, one component, a draft page, the checks, the PR, publishing, and the LinkedIn post that points to it. Use when someone asks for "a map", "an interactive page", "a tools map", "something readers can explore/filter/search", "a custom interactive post", or asks to add or fix entries on the AI Tools Map. Do NOT use for a normal written post (author-post), for adding an existing component to a post (upgrade-post), or for a reusable blog-ui component with no page of its own (modify-blog-ui-component).
---

# Author an interactive page

An interactive page is **one data file, one component and one short page**. The reader presses,
filters or searches; the words live in the data. The worked example is the AI Tools Map:

| Part | File |
|---|---|
| Data | `bytesofpurpose-blog/src/data/ai-tools.json` |
| Component | `bytesofpurpose-blog/src/components/ToolsMap/` |
| Page | `bytesofpurpose-blog/docs/craft/generative-ai/genai-tools.mdx` |
| Data test | `bytesofpurpose-blog/test/unit/ai-tools-data.test.ts` |
| Showcase | `bytesofpurpose-blog/docs/handbook/components/structural/tools-map.mdx` |

This skill is the order of work. The detail stays in the skill that owns it: `author-post`
(frontmatter, where a page goes), `implement-with-design-system` (tokens, colours, type),
`modify-blog-ui-component` (when it should be a shared part), `maintain-showcase`, `deploy-site`.

## Is an interactive page the right thing?

Yes when a reader wants **their** part of something big: many entries, sorted more than one way.
If everyone reads the same thing top to bottom, write a post. If it fits in one table, use a table.

## Steps

1. **Look for what exists.** Search the site for a page or draft on the topic, and
   `docs/handbook/components/` for a component that already does the job. Reuse the address of an
   old draft, and carry over what it held.

2. **Collect the facts.** Each entry gets a name, one plain line on what it is for, and its official
   link. Write the rule for each group (what it is, when a reader needs it) before sorting. An entry
   goes in one group only. A name from a private repo or note needs the person's OK before it is on
   a public page, and only the name: no notes, ratings or gaps.

3. **Mock it up.** One self-contained HTML file that reads the real data, in
   `bytesofpurpose-blog/static/mockups/` of the checkout the local preview runs from. Never commit
   it. Give the person the preview address with the Comment button, not a claude.ai link: they
   review here, and may be signed in to another account there. Show real entries, not filler;
   people react to what is missing.

4. **Work the comments until they stop.** Answer each with `development-manager:answer-page-comments`.
   Expect the first round to change the shape and later rounds to add groups, so keep both in the
   data, not in the markup. Go on to step 5 when the person says to, or when they ask to move on
   with nothing left open.

5. **Build it.**
   - The JSON file becomes the source of truth. Any script that made it is finished; from here,
     edit the JSON.
   - One component, no props, that reads the file. Everything on the page (counts, groups, search)
     is worked out from the data, so adding an entry is one edit.
   - Real buttons and links, a label on the search box, `aria-pressed` on what is chosen, and an
     `aria-live` region for what changes. If pressing something changes a part further down, scroll
     there, or on a phone nothing seems to happen.
   - Wide content scrolls inside its own box. The page itself never scrolls sideways.
   - Logos are files in `static/img/<name>/`, on a white tile so they show in dark mode. Run
     `make image-strip FILE=<path>` on each PNG first, or the commit is refused. No logo: use an
     icon from the set, never an emoji.
   - A data test: every entry has its line, link and a real group; no name twice; every logo file
     exists and is used.

6. **Write the page and the showcase**, both with `draft: true`. The page says what it is, how to
   read it, and what being listed does **not** mean. Claim only what was checked.

7. **Check it.**
   - `scripts/look.mjs` on the local page, then **open the four pictures**. It finds sideways
     scroll and small buttons, not an ugly or confusing page.
   - Press things yourself on the phone size: choose a group, search, clear the search.
   - `scripts/check-links.mjs` on the data file. List the "not confirmed" ones in the PR.
   - `npx jest`, `npx tsc --noEmit`, and at the repo root `make validate-ds-tokens validate-links
     validate-mdx-imports validate-structure check-contrast`.

8. **Open one PR** with the page, component, data, test, showcase and the comment threads. Then
   delete the mock-up and show the person the real draft in the local preview.

9. **Publish only on their word.** Take both pages out of draft, link the page from its section's
   README and from related live pages (a live page must never link to a draft), then `deploy-site`.

10. **Draft the LinkedIn post**, in the social hub repo, while the page is still a draft. It is a
    `guide` post in the "Ask the reader" style: a question that names the reader's problem, what
    the page is, the short link, and what is missing from their part. The picture is a **real
    screenshot of the page**, cropped to the few parts that can be read on a phone (three columns,
    not sixteen), under a short title. The hub won't schedule it until the page is live.

## Add or fix an entry on a live page

1. Edit the data file: the entry's line, link, group and logo.
2. Run the data test, and `scripts/check-links.mjs <data> --only <part of the link>`.
3. Add it with the next change to the blog; one entry is not a PR of its own.

For the AI Tools Map: a tool that turns up in research goes on it once its official page has been
opened. Entries in the field columns carry a `kind` (`skill`, `mcp` or `app`); plain tools have
none. If a post or picture says how many fields there are, change it with the data.

## Scripts: when to use each

| Script | What it does | When | Command |
|---|---|---|---|
| `scripts/look.mjs` | Pictures of the page at 1280 and 375 px, light and dark. Fails on sideways scroll, controls under 44 px on the phone, script errors, or a missing component | Step 7, and after any change to the look | `node .claude/skills/author-interactive-page/scripts/look.mjs <url> --root '<selector>' [--out <folder>]` |
| `scripts/check-links.mjs` | Opens each https link in the data file once. Dead links fail; sites that refuse programs are listed as not confirmed | Steps 2 and 7, and after adding an entry | `node .claude/skills/author-interactive-page/scripts/check-links.mjs <data.json> [--only <text>]` |

## Troubleshooting

| What you see | Why | Fix |
|---|---|---|
| Commit refused: "a staged picture carries hidden data" | A PNG logo has metadata | `make image-strip FILE=<path>`, and strip the originals too if a script copies them in again |
| Headings lose their weight, or buttons their colour | A reset such as `.map button` is stronger than a single class | Write the reset as `:where(.map) button` |
| Columns don't line up with the heading above them | The scrolling box snaps to its own edge | Give it `scroll-padding` equal to its side padding |
| Two old unit tests fail with "Cannot find module 'clsx'" | A worktree has no `packages/blog-ui/node_modules` | Link it to the main checkout's, or install there |
| The page is there but 404s on the live site | It is still `draft: true` | Step 9 |
