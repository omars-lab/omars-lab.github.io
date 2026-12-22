import fs from 'fs';
import path from 'path';
import data from '../../src/data/ai-tools.json';
import glyphs from '../../src/components/ToolsMap/glyphs.json';

// The AI tools map reads everything from this one file, so a slip in a row shows up on the page.
const buckets = new Map(data.buckets.map((b) => [b.id, b]));
const tools = data.tools as {name: string; bucket: string; site: string; line: string; kind?: string; icon?: string}[];

test('every tool has a line, an https link and a real group, and no name is used twice', () => {
  const bad = tools.filter((t) => !t.line || !t.site.startsWith('https://') || !buckets.has(t.bucket));
  expect(bad).toEqual([]);
  expect(new Set(tools.map((t) => t.name)).size).toBe(tools.length);
});

test('entries in the field columns say what kind they are; the rest are plain tools', () => {
  const bad = tools.filter((t) =>
    buckets.get(t.bucket)!.lane === 'skills' ? !['skill', 'mcp', 'app'].includes(t.kind ?? '') : t.kind !== undefined,
  );
  expect(bad).toEqual([]);
});

test('every logo is in static/img/ai-tools and every logo there is used', () => {
  const dir = path.join(__dirname, '../../static/img/ai-tools');
  const used = new Set(tools.map((t) => t.icon).filter(Boolean));
  const onDisk = fs.readdirSync(dir).filter((f) => /\.(svg|png)$/.test(f));
  expect([...used].filter((f) => !onDisk.includes(f!))).toEqual([]);
  expect(onDisk.filter((f) => !used.has(f))).toEqual([]);
});

test('every group has a tool, an icon, a layer, and links to real groups', () => {
  const lanes = new Set(data.lanes.map((l) => l.id));
  const bad = data.buckets.filter(
    (b) =>
      !tools.some((t) => t.bucket === b.id) ||
      !(b.icon in glyphs) ||
      !lanes.has(b.lane) ||
      b.links.some((l) => !buckets.has(l)),
  );
  expect(bad).toEqual([]);
});
