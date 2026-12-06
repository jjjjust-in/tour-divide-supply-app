#!/usr/bin/env node
// Make a batch of notebook codes for printing on the code cards.
//
//   CODE_SECRET=... node scripts/make-codes.mjs --edition 27 --from 1 --count 250 > codes-2027-001-250.csv
//
// Use the same CODE_SECRET that's set in Netlify. Keep track of which serials
// you've printed so the next batch starts where this one ended.
import { makeCode, MAX_SERIAL } from '../netlify/lib/codes.mjs';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((pairs, a, i, all) => (a.startsWith('--') ? [...pairs, [a.slice(2), all[i + 1]]] : pairs), []),
);
const edition = Number(args.edition ?? 27);
const from = Number(args.from ?? 1);
const count = Number(args.count ?? 100);
const secret = process.env.CODE_SECRET;

if (!secret) {
  console.error('Set CODE_SECRET first (the same value as in Netlify).');
  process.exit(1);
}
if (from + count - 1 > MAX_SERIAL) {
  console.error(`Serials only go up to ${MAX_SERIAL} per edition.`);
  process.exit(1);
}

console.log('serial,code');
for (let s = from; s < from + count; s++) console.log(`${s},${makeCode(edition, s, secret)}`);
