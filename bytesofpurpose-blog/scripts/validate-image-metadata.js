#!/usr/bin/env node

/**
 * validate-image-metadata.js: no picture on the site carries hidden data (camera, date, GPS place,
 * app, free text), and --fix takes it out in place, leaving the pixels the same.
 *
 * The check itself lives in the code-quality-manager plugin
 * (skills/manage-repo-security/scripts/picture-hidden-data.mjs), shared with social-presence-hub,
 * so the two repos stop keeping two copies of it (social hub backlog #278). This file only finds
 * that script and runs it with the same arguments:
 *
 *   1. the file named in PICTURE_HIDDEN_DATA_SCRIPT, when that is set;
 *   2. otherwise the highest installed version under
 *      ~/.claude/plugins/cache/oeid-claude-plugins/code-quality-manager/.
 *
 * If neither is there it stops with exit 2 and says how to install it: a commit is never let
 * through unchecked.
 *
 * Usage:  node scripts/validate-image-metadata.js [--staged] [--fix] [file-or-dir ...]
 *         node scripts/validate-image-metadata.js --selftest
 * Exit:   the checker's own: 1 when a picture carries hidden data (and --fix was not given),
 *         2 on a usage error or when the checker is not installed, 0 otherwise.
 *
 * Plain CommonJS so it runs on whatever node the pre-commit hook finds (v18 included).
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ENV = 'PICTURE_HIDDEN_DATA_SCRIPT';
const CACHE = path.join(os.homedir(), '.claude', 'plugins', 'cache', 'oeid-claude-plugins', 'code-quality-manager');
const SCRIPT = ['skills', 'manage-repo-security', 'scripts', 'picture-hidden-data.mjs'];
const HOW = `Install the plugin (/plugin install code-quality-manager@oeid-claude-plugins), or set ${ENV} to the script's path.`;

function scriptPath() {
  if (process.env[ENV]) return process.env[ENV];
  let names = [];
  try {
    names = fs.readdirSync(CACHE);
  } catch (e) {
    // not installed
  }
  const versions = names
    .filter((n) => /^\d+(\.\d+)*$/.test(n))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!versions.length) return null;
  return path.join(CACHE, versions[versions.length - 1], ...SCRIPT);
}

// The repo root, so the checker's default (every committed picture) and --staged read this repo.
const repo = path.resolve(__dirname, '..', '..');
const args = process.argv.slice(2);

// With --staged and no picture staged there is nothing to check, so a commit of pages alone never
// needs the plugin (as the plugin's own pre-commit-pictures.sh does).
if (args.includes('--staged')) {
  const staged = spawnSync('git', ['-C', repo, 'diff', '--cached', '--name-only', '--diff-filter=ACMR'], { encoding: 'utf8' });
  if (staged.status === 0 && !staged.stdout.split('\n').some((f) => /\.(png|jpe?g)$/i.test(f))) process.exit(0);
}

const script = scriptPath();
if (!script || !fs.existsSync(script)) {
  console.error(`ev=image_checker_missing tried="${script || CACHE}" msg="The picture checker is not installed. ${HOW}"`);
  process.exit(2);
}

const run = spawnSync(process.execPath, [script, ...(args.includes('--selftest') ? [] : ['--repo', repo]), ...args], { stdio: 'inherit' });
if (run.error) {
  console.error(`ev=image_checker_failed script="${script}" msg="${run.error.message}"`);
  process.exit(2);
}
process.exit(run.status === null ? 2 : run.status);
