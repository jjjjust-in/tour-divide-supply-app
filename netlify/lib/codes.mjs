// Notebook unlock codes.
//
// A code looks like TD27-K4M9P-2XQ7R:
//   TD27   the edition (the 2027 notebook)
//   K4M    the notebook's serial number (3 characters, up to 32,768 per edition)
//   9P2XQ7R a 35-bit signature of edition + serial, made with CODE_SECRET
//
// Codes can't be guessed or made up without the secret, and checking one needs
// no database. Characters are Crockford base32, so there's no O/0 or I/1/L mix-up:
// normalize() reads O as 0 and I or L as 1.
import { createHmac, timingSafeEqual } from 'node:crypto';

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const SERIAL_CHARS = 3;
const TAG_CHARS = 7;
export const MAX_SERIAL = 32 ** SERIAL_CHARS - 1;

function encode(n, length) {
  let out = '';
  for (let i = 0; i < length; i++) {
    out = ALPHABET[n % 32] + out;
    n = Math.floor(n / 32);
  }
  return out;
}

function decode(s) {
  let n = 0;
  for (const ch of s) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) return null;
    n = n * 32 + v;
  }
  return n;
}

function signature(edition, serial, secret) {
  const digest = createHmac('sha256', secret).update(`TD${edition}:${serial}`).digest();
  // First 35 bits of the digest as 7 base32 characters
  let bits = 0n;
  for (let i = 0; i < 5; i++) bits = (bits << 8n) | BigInt(digest[i]);
  bits >>= 5n; // 40 bits -> 35
  return encode(Number(bits), TAG_CHARS);
}

/** Uppercase, drop spaces and dashes, and fix look-alike characters. */
export function normalize(input) {
  return String(input ?? '')
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}

export function makeCode(edition, serial, secret) {
  if (!secret) throw new Error('CODE_SECRET is not set');
  if (!Number.isInteger(serial) || serial < 0 || serial > MAX_SERIAL) throw new Error(`Serial must be 0-${MAX_SERIAL}`);
  const body = encode(serial, SERIAL_CHARS) + signature(edition, serial, secret);
  return `TD${edition}-${body.slice(0, 5)}-${body.slice(5)}`;
}

/** Returns { edition, serial, code } for a valid code, or null. */
export function parseCode(input, secret) {
  if (!secret) throw new Error('CODE_SECRET is not set');
  const m = normalize(input).match(/^TD(\d{2})([0-9A-Z]{10})$/);
  if (!m) return null;
  const edition = Number(m[1]);
  const serial = decode(m[2].slice(0, SERIAL_CHARS));
  if (serial === null) return null;
  const given = Buffer.from(m[2].slice(SERIAL_CHARS));
  const expected = Buffer.from(signature(edition, serial, secret));
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return { edition, serial, code: makeCode(edition, serial, secret) };
}
