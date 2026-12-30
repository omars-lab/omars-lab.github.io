#!/usr/bin/env node
// Look at one page the way a reader will: a computer and a phone, light and dark. Saves four
// full-page pictures and fails on what a picture can hide: sideways scroll, small tap targets,
// script errors, or the component missing. It does not press anything; do that by hand.
//   node look.mjs <url> --root '<css selector of the component>' [--out <folder>]
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';

const args = process.argv.slice(2);
const opt = (k) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : undefined);
const url = args[0];
const root = opt('root');
if (!/^https?:/.test(url ?? '') || !root) {
  console.error("usage: look.mjs <url> --root '<css selector>' [--out <folder>]");
  process.exit(2);
}
const out = opt('out') ?? fs.mkdtempSync(path.join(os.tmpdir(), 'look-'));
fs.mkdirSync(out, {recursive: true});
const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../bytesofpurpose-blog/package.json');
const pw = createRequire(site)('@playwright/test');
const log = (ev, o) => console.log(`${new Date().toISOString()} ev=${ev} ` + Object.entries(o).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(' '));

// Whichever browser is already here; Firefox first, since this repo's e2e tests use it.
let browser;
const missing = [];
for (const kind of ['firefox', 'chromium']) {
  try {
    browser = await pw[kind].launch();
    log('browser', {kind});
    break;
  } catch (e) {
    missing.push(`${kind}: ${e.message.split('\n')[0]}`);
  }
}
if (!browser) {
  log('error', {msg: 'no browser for Playwright; in bytesofpurpose-blog run: npx playwright install firefox', missing});
  process.exit(2);
}
let bad = 0;
async function look(name, width, height, theme) {
  const page = await browser.newPage({viewport: {width, height}, colorScheme: theme});
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
  try {
    await page.goto(url, {waitUntil: 'load', timeout: 45000});
    await page.waitForSelector(root, {timeout: 30000});
  } catch (e) {
    log('look_failed', {view: name, theme, msg: e.message.split('\n')[0]});
    bad++;
    await page.close();
    return;
  }
  await page.addStyleTag({content: '#__page-comments{display:none!important}'});
  // Scroll through once so lazy pictures load.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    scrollTo(0, 0);
  });
  const seen = await page.evaluate((sel) => {
    const small = [...document.querySelectorAll(`${sel} button, ${sel} input, ${sel} select`)].filter(
      (el) => el.offsetParent && el.getBoundingClientRect().height < 44,
    );
    return {
      sideways: document.documentElement.scrollWidth - innerWidth,
      small: small.map((el) => (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 30)),
    };
  }, root);
  const file = path.join(out, `${name}-${theme}.png`);
  await page.screenshot({path: file, fullPage: true});
  const smallOnPhone = name === 'phone' ? seen.small : [];
  const ok = seen.sideways <= 0 && !smallOnPhone.length && !errors.length;
  if (!ok) bad++;
  log(ok ? 'look_ok' : 'look_bad', {view: name, theme, sideways_px: seen.sideways, small_targets: smallOnPhone, errors, picture: file});
  await page.close();
}
await Promise.all(
  ['light', 'dark'].flatMap((theme) => [look('desktop', 1280, 900, theme), look('phone', 375, 812, theme)]),
);
await browser.close();
process.exit(bad ? 1 : 0);
