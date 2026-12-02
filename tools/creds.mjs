#!/usr/bin/env node
// TSA Creds Library – data tool. Holds no secrets.
//
//   node tools/creds.mjs decrypt   data.enc.json  -> .local/data.json
//   node tools/creds.mjs encrypt   .local/data.json -> data.enc.json (same salt + iter, fresh iv)
//   node tools/creds.mjs verify    round-trip check + project counts
//   node tools/creds.mjs check     offline data checks (types, ids, years)
//
// Password: env var TSA_PW, otherwise a hidden prompt.
// Format matches index.html: PBKDF2-SHA256 -> AES-GCM-256, ct = ciphertext + 16-byte tag.

import { webcrypto as crypto } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENC = join(ROOT, 'data.enc.json');
const PLAIN = join(ROOT, '.local', 'data.json');
const TYPES = ['Campaigns', 'KOL & Creator Engagement', 'Instagram Content', 'TikTok Content', 'Video Production',
  'Photography', '3D & Motion', 'Events & Activations', 'Launch', 'AI'];
const SECTIONS = ['social', 'campaigns', 'kol'];

const b64 = (u8) => Buffer.from(u8).toString('base64');
const unb64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));
const die = (msg) => { console.error('✗ ' + msg); process.exit(1); };

async function getPassword() {
  if (process.env.TSA_PW) return process.env.TSA_PW;
  if (!process.stdin.isTTY) die('No password. Set TSA_PW or run in a terminal to get a hidden prompt.');
  process.stdout.write('Team password: ');
  return new Promise((resolve) => {
    let pw = '';
    process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding('utf8');
    const onData = (ch) => {
      for (const c of ch) {
        if (c === '\r' || c === '\n') {
          process.stdin.setRawMode(false); process.stdin.pause(); process.stdin.off('data', onData);
          process.stdout.write('\n'); return resolve(pw);
        }
        if (c === '\u0003') { process.stdout.write('\n'); process.exit(130); }
        if (c === '\u007f' || c === '\b') pw = pw.slice(0, -1); else pw += c;
      }
    };
    process.stdin.on('data', onData);
  });
}

async function deriveKey(pw, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

function readEnc() {
  const e = JSON.parse(readFileSync(ENC, 'utf8'));
  if (e.v !== 1 || e.kdf !== 'PBKDF2-SHA256' || !e.iter || !e.salt || !e.iv || !e.ct) die('data.enc.json is not in the expected format.');
  return e;
}

async function decryptWith(e, pw) {
  const key = await deriveKey(pw, unb64(e.salt), e.iter);
  try {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(e.iv) }, key, unb64(e.ct));
    return { key, data: JSON.parse(new TextDecoder().decode(pt)) };
  } catch (err) {
    if (err && err.name === 'OperationError') die("That password isn't right.");
    throw err;
  }
}

async function encryptWith(e, key, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(data)));
  return { v: 1, kdf: 'PBKDF2-SHA256', iter: e.iter, salt: e.salt, iv: b64(iv), ct: b64(new Uint8Array(ct)) };
}

function summary(d) {
  const P = Array.isArray(d.projects) ? d.projects : [];
  const by = {};
  for (const p of P) { const y = String(p.year ?? '?'); by[y] ??= { total: 0, live: 0, archived: 0 }; by[y].total++; p.archived ? by[y].archived++ : by[y].live++; }
  const live = P.filter((p) => !p.archived).length;
  console.log(`Projects: ${P.length} (${live} live, ${P.length - live} archived)`);
  for (const y of Object.keys(by).sort().reverse()) console.log(`  ${y}: ${by[y].total}  (live ${by[y].live}, archived ${by[y].archived})`);
  console.log(`Decks: ${Object.keys(d.decks || {}).length}   deckMakerUrl: ${d.deckMakerUrl ? 'set' : 'not set'}   updated: ${d.updated || '-'}`);
}

function check(d) {
  const problems = [];
  const P = Array.isArray(d.projects) ? d.projects : [];
  const seen = new Set();
  for (const p of P) {
    const who = `${p.id || '(no id)'} – ${p.client || '?'}`;
    if (!p.id) problems.push(`${who}: missing id`);
    else if (seen.has(p.id)) problems.push(`${who}: duplicate id`); else seen.add(p.id);
    if (!Number.isInteger(p.year)) problems.push(`${who}: missing or non-numeric year`);
    if (!SECTIONS.includes(p.section)) problems.push(`${who}: section "${p.section}" is not social/campaigns/kol`);
    for (const s of p.services || []) if (!TYPES.includes(s)) problems.push(`${who}: type "${s}" is not one of the 10 types`);
    if (!p.deckId) problems.push(`${who}: no deckId`);
    else if (!d.decks?.[p.deckId]) problems.push(`${who}: deckId is not a registered master deck`);
    if (!Array.isArray(p.slides) || !p.slides.length) problems.push(`${who}: no slides`);
    else if (new Set(p.slides).size !== p.slides.length) problems.push(`${who}: the same slide is listed twice`);
  }
  if (d.baseDeck && !d.decks?.[d.baseDeck]) problems.push('baseDeck is not a registered master deck');
  console.log(problems.length ? `${problems.length} problem(s):\n  - ` + problems.join('\n  - ') : 'Offline checks passed.');
  console.log('(Slide IDs still existing in their decks is checked separately against Google Slides.)');
  return problems.length;
}

const cmd = process.argv[2];
if (!['decrypt', 'encrypt', 'verify', 'check'].includes(cmd)) die('Usage: node tools/creds.mjs decrypt|encrypt|verify|check');

if (cmd === 'check' && existsSync(PLAIN)) process.exit(check(JSON.parse(readFileSync(PLAIN, 'utf8'))) ? 2 : 0);

const e = readEnc();
const pw = await getPassword();
const { key, data } = await decryptWith(e, pw); // always proves the password matches the live file

if (cmd === 'decrypt') {
  mkdirSync(dirname(PLAIN), { recursive: true });
  writeFileSync(PLAIN, JSON.stringify(data, null, 1) + '\n', { mode: 0o600 });
  console.log('✓ Decrypted to .local/data.json');
  summary(data);
} else if (cmd === 'encrypt') {
  if (!existsSync(PLAIN)) die('No .local/data.json. Run decrypt first.');
  let next;
  try { next = JSON.parse(readFileSync(PLAIN, 'utf8')); } catch { die('.local/data.json is not valid JSON.'); }
  if (!Array.isArray(next.projects)) die('.local/data.json has no projects list.');
  const out = await encryptWith(e, key, next);
  const back = await decryptWith(out, pw); // round-trip before writing
  if (JSON.stringify(back.data) !== JSON.stringify(next)) die('Round-trip mismatch; nothing written.');
  writeFileSync(ENC, JSON.stringify(out));
  console.log('✓ Encrypted .local/data.json -> data.enc.json (same salt + iter, new iv)');
  summary(next);
} else if (cmd === 'verify') {
  const again = await encryptWith(e, key, data);
  const back = await decryptWith(again, pw);
  if (JSON.stringify(back.data) !== JSON.stringify(data)) die('Round-trip failed.');
  console.log('✓ data.enc.json decrypts and round-trips with this password');
  if (existsSync(PLAIN)) {
    const local = JSON.parse(readFileSync(PLAIN, 'utf8'));
    console.log(JSON.stringify(local) === JSON.stringify(data) ? '✓ Matches .local/data.json' : '! Differs from .local/data.json (not encrypted yet?)');
  }
  summary(data);
} else if (cmd === 'check') {
  const src = existsSync(PLAIN) ? JSON.parse(readFileSync(PLAIN, 'utf8')) : data;
  process.exit(check(src) ? 2 : 0);
}
