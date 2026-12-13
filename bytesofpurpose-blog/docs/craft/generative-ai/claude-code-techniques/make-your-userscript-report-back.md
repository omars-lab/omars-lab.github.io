---
title: 'Make Your Userscript Report Back'
description: 'When Claude Code writes a browser script for a site it cannot open, have the script send back what it found, so Claude fixes it from the real page.'
slug: /generative-ai/claude-code-techniques/make-your-userscript-report-back
kind: technique
usefulness: 2 # 1 to 5: how much a typical Claude Code user gets from it; the sidebar follows it
sidebar_position: 18.5
authors: [oeid]
tags: [claude-code, ai, productivity, userscripts, debugging]
image: /img/claude-code/make-your-userscript-report-back.png
draft: true
questions:
  - How do you get Claude to fix a browser script on a page it can't open itself?
  - How do I debug a Tampermonkey script on a site that needs my login?
---

## What annoyed me

I asked Claude Code for a Tampermonkey script: a button on my own LinkedIn posts that sends the
comments to the local hub where I write my post retros. Claude can't open LinkedIn signed in as
me, and I don't want any program doing that. So every fix was a guess. I'd reload the page, type
"nothing happened", and Claude would guess again. LinkedIn's class names are scrambled and change
often, so guessing went nowhere.

## What I did about it

I had the script **report back**. Claude still never opens the page; the page tells Claude what it
holds, on the loads I make myself. Four parts:

1. **Install from a local link.** The local server serves the script at an `http://127.0.0.1/…user.js`
   address. Opening it in the browser brings up Tampermonkey's own install page. With `@updateURL`
   pointing at the same link, the script updates itself after that.
2. **A dev loader.** A tiny installed script that pulls the real one in with `@require` from the
   local server. Set Tampermonkey's update interval for external files to "Always", and an edit
   shows on the next reload (the first reload fetches it, the second runs it).
3. **A health report after load.** The script sends one line to the local server: it started, it
   found what it needs (with counts), or it didn't, or it hit an error. When something is off, it
   sends the page's markup too.
4. **Claude reads the saved page, offline.** A small inspector opens the saved markup in a headless
   browser with the network cut off and prints only its shape: tags, test ids, label patterns and
   text lengths. Claude fixes the selectors from what the page really holds.

The saved pages hold other people's names and words, so they stay in a gitignored folder on my Mac,
and the inspector prints structure, never the text.

## Set it up

The report is a few lines in the script. `hub()` is your call to the local server:

```js
function report(ev, fields, withDom) {
  console.log('[my-script] ev=' + ev, fields || {})
  const body = { ev, version: VERSION, fields: fields || {} }
  if (withDom) body.dom = document.documentElement.outerHTML
  return hub('POST', '/api/my-script/report', body)
}

report('start', { url: location.pathname })
// after it looks for what it needs:
report(found ? 'health_ok' : 'health_off', { items: count }, !found)
```

The dev loader is the whole installed script while you're working on it:

```js
// ==UserScript==
// @name         My script (dev)
// @match        https://www.example.com/*
// @require      http://127.0.0.1:4000/my-script.user.js
// @grant        GM_xmlhttpRequest
// @connect      127.0.0.1
// ==/UserScript==
```

Then tell Claude, in the repo's `CLAUDE.md` or the skill that owns the script: read the newest
report and saved page before changing a selector, and never guess at the page's markup.

**Strict sites need two more things.** LinkedIn sends a strict Content Security Policy with
Trusted Types, which blocks a page `fetch` to `127.0.0.1`, `new Function` and `innerHTML`. Call
the local server through `GM_xmlhttpRequest` (with `@connect 127.0.0.1`), which Tampermonkey makes
outside the page. Build any UI with `createElement` and `textContent`. `@require` works because
Tampermonkey fetches the file itself.

## What it looks like

![The report function in the comment button's userscript: it logs the event and, when asked, sends the page's markup to the local server.](/img/claude-code/make-your-userscript-report-back.png)

The first live run on one of my posts did nothing on screen. Its report said why, and **the fix took
minutes**. A later run brought the replies in flat. The saved page showed that LinkedIn puts every
comment and reply side by side in one list, a reply set apart only by its indent. Claude changed
the script to nest by that, and the next import filed **33 threads, 40 comments with 7 replies**,
each reply under the comment it answers.

The script only runs on pages I open myself, and it only acts on my click. It never types, reacts
or posts.

## Why it works

- **Claude debugs from evidence, not from my description.** "Nothing happened" became a line with
  the reason and a copy of the page.
- **The loop is short.** Edit, reload, read the report: no reinstall and no copying files around.
- **The boundary holds.** Nothing signs in or browses for me. The page reports on loads I already
  make.

I'm packaging the install and develop steps as two skills in my Claude Code plugins, and I'll link
them here once they're public.

## Related

- [Commenting on Your Own Pages](/craft/generative-ai/claude-code-techniques/commenting-on-your-own-pages): the same idea for pages Claude builds, where I click the part I mean.
- [Looking at the Page Before Reading the CSS](/craft/generative-ai/claude-code-techniques/looking-at-the-page-before-reading-the-css): look at the real render before guessing at a fix.
- My "How I Used Claude Today" posts on LinkedIn.
