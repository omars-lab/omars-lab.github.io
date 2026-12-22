#!/usr/bin/env node
// Open every https link in a page's data file, once each. A dead link (404, 410, no such site)
// fails. A site that refuses programs (401, 403, 429) or errors is listed as "not confirmed", never
// as fine: open those by hand, or say on the page or PR that they were not checked.
//   node check-links.mjs <data.json> [--only <text in the link>]
import fs from 'node:fs';

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
if (!args[0]) {
  console.error('usage: check-links.mjs <data.json> [--only <text>]');
  process.exit(2);
}
const links = new Set();
(function walk(v) {
  if (typeof v === 'string') {
    if (v.startsWith('https://') && v.includes(only)) links.add(v);
  } else if (v && typeof v === 'object') Object.values(v).forEach(walk);
})(JSON.parse(fs.readFileSync(args[0], 'utf8')));
if (!links.size) {
  console.error(`ev=error msg="no https links in ${args[0]}${only ? ` containing ${only}` : ''}"`);
  process.exit(2);
}
const queue = [...links];
const dead = [];
const unsure = [];
let ok = 0;
async function worker() {
  for (let url; (url = queue.pop()); ) {
    try {
      const r = await fetch(url, {headers: {'user-agent': 'Mozilla/5.0'}, signal: AbortSignal.timeout(20000)});
      await r.body?.cancel();
      if (r.ok) ok++;
      else (r.status === 404 || r.status === 410 ? dead : unsure).push(`${r.status} ${url}`);
    } catch (e) {
      const why = e.cause?.code ?? e.name;
      (why === 'ENOTFOUND' ? dead : unsure).push(`${why} ${url}`);
    }
  }
}
console.log(`${new Date().toISOString()} ev=links_start links=${links.size}`);
await Promise.all(Array.from({length: 16}, worker));
for (const d of dead.sort()) console.log(`ev=link_dead ${d}`);
for (const u of unsure.sort()) console.log(`ev=link_not_confirmed ${u}`);
console.log(`${new Date().toISOString()} ev=links_done ok=${ok} dead=${dead.length} not_confirmed=${unsure.length}`);
process.exit(dead.length ? 1 : 0);
