#!/usr/bin/env node
// A diary link is the only credential a diary has, and this repository is
// public. This check fails when a tracked file holds something shaped like a
// real diary key, a stored document's address or an invitation, so that none
// can be committed by accident. Made-up keys in the docs and tests pass: a real
// key is random, and theirs repeat letters (XXXX-…, AAAA-BBBB-…). Matches are
// printed masked, because CI logs are public too.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const KEY = /(?<![A-Za-z0-9-])(?:[A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}(?![A-Za-z0-9-])/g;
const DOC = /\/api\/d\/[0-9a-f]{32}(?![0-9a-f])/g;
const INVITE = /[#&]nou=([A-Za-z0-9_-]{6,})/g;
const madeUp = (key) => key.split('-').every((group) => new Set(group).size <= 2);
const TEST_INVITES = new Set(['TEST-INVITE']);
const mask = (s) => s.slice(0, 2) + '…(' + s.length + ' characters)';

// Tracked files, plus new ones that are not ignored, so it also works before the first commit of a file.
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const found = [];
for (const file of files) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { continue; }
  if (text.includes('\0')) continue; // images and fonts
  text.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(KEY)) if (!madeUp(m[0])) found.push([file, i + 1, 'diary key', m[0]]);
    for (const m of line.matchAll(DOC)) found.push([file, i + 1, 'stored document address', m[0].slice(7)]);
    for (const m of line.matchAll(INVITE)) if (!TEST_INVITES.has(m[1])) found.push([file, i + 1, 'invitation', m[1]]);
  });
}
for (const [file, line, what, value] of found) console.error(file + ':' + line + '  possible ' + what + ': ' + mask(value));
if (found.length) { console.error('\n' + found.length + ' possible secret(s). Remove them before committing.'); process.exit(1); }
console.log('no diary keys, document addresses or invitations in ' + files.length + ' files');
