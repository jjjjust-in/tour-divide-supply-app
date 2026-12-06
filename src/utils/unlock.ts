import { get, set } from 'idb-keyval';
import type { Resupply } from '../types';

// Notebook codes unlock Justin's resupply and lodging stops. The server checks
// the code (netlify/functions/redeem.mts) and sends the stops once; after that
// they live on the device like everything else and work offline.

export interface Unlock {
  code: string;
  edition: number;
  unlockedAt: number;
}

const UNLOCK_KEY = 'td-supply-unlock';
const DEVICE_KEY = 'td-supply-device';

export async function loadUnlock(): Promise<Unlock | null> {
  try {
    return (await get<Unlock>(UNLOCK_KEY)) ?? null;
  } catch {
    return null;
  }
}

/** A random id for this device, so one code can be limited to a few devices. */
async function deviceId(): Promise<string> {
  let id = await get<string>(DEVICE_KEY).catch(() => undefined);
  if (!id) {
    id = crypto.randomUUID();
    await set(DEVICE_KEY, id).catch(() => {});
  }
  return id;
}

/** Formats what the rider types as TD27-XXXXX-XXXXX, fixing look-alike characters. */
export function formatCode(input: string): string {
  const raw = input.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').slice(0, 14);
  return [raw.slice(0, 4), raw.slice(4, 9), raw.slice(9, 14)].filter(Boolean).join('-');
}

export const isCompleteCode = (formatted: string) => /^TD\d{2}-[0-9A-Z]{5}-[0-9A-Z]{5}$/.test(formatted);

export type RedeemResult =
  | { ok: true; unlock: Unlock; stops: Resupply[] }
  | { ok: false; message: string };

export async function redeemCode(code: string): Promise<RedeemResult> {
  let res: Response;
  try {
    res = await fetch('/.netlify/functions/redeem', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code, deviceId: await deviceId() }),
    });
  } catch {
    return { ok: false, message: "No connection. Unlock once while you have signal, and the stops stay on your phone after that." };
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.stops) {
    return { ok: false, message: body?.message ?? 'Something went wrong. Try again in a minute.' };
  }
  const unlock: Unlock = { code: body.code, edition: body.edition, unlockedAt: Date.now() };
  await set(UNLOCK_KEY, unlock).catch(() => {});
  const now = Date.now();
  const stops = (body.stops as Omit<Resupply, 'timestamp'>[]).map((s) => ({ ...s, timestamp: now }));
  return { ok: true, unlock, stops };
}

/**
 * Puts unlocked stops into the rider's list. Their own stops are never touched,
 * and earlier unlocked stops are replaced with the fresh set. Editing an
 * unlocked stop makes it the rider's own (App drops its source), so it stays.
 */
export function mergeStops(current: Resupply[], unlocked: Resupply[]): Resupply[] {
  const kept = current.filter((r) => r.source !== 'td-supply');
  const keptIds = new Set(kept.map((r) => r.id));
  return [...kept, ...unlocked.filter((r) => !keptIds.has(r.id))];
}
