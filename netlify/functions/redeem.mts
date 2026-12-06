// POST /.netlify/functions/redeem  { code, deviceId }
// Checks a notebook code and sends back that edition's stops.
//
// Needs the CODE_SECRET environment variable in Netlify (Site settings >
// Environment variables). Each code works on up to MAX_DEVICES devices;
// redeeming again on a device that already has it always works, so a rider
// can re-download after clearing their data.
import { getStore } from '@netlify/blobs';
import { parseCode } from '../lib/codes.mjs';
import stops2027 from '../data/stops-2027.json';

const MAX_DEVICES = 3;
const EDITIONS: Record<number, typeof stops2027> = { 27: stops2027 };

type Redemption = { devices: string[]; firstAt: number };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req: Request) => {
  if (req.method !== 'POST') return json(405, { error: 'method', message: 'Use POST.' });

  let body: { code?: string; deviceId?: string };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'bad-request', message: 'Send a code.' });
  }
  const deviceId = String(body.deviceId ?? '').slice(0, 64);
  if (!body.code || !deviceId) return json(400, { error: 'bad-request', message: 'Send a code.' });

  const secret = process.env.CODE_SECRET;
  if (!secret) return json(503, { error: 'not-configured', message: "Unlocking isn't switched on yet. Try again soon." });

  const parsed = parseCode(body.code, secret);
  if (!parsed) return json(404, { error: 'invalid', message: "That code doesn't match a notebook. Check it and try again." });

  const stops = EDITIONS[parsed.edition];
  if (!stops) return json(404, { error: 'edition', message: `The ${2000 + parsed.edition} stops aren't out yet.` });

  const store = getStore('redemptions');
  const record = ((await store.get(parsed.code, { type: 'json' })) as Redemption | null) ?? { devices: [], firstAt: Date.now() };
  if (!record.devices.includes(deviceId)) {
    if (record.devices.length >= MAX_DEVICES) {
      return json(409, { error: 'device-limit', message: `This code is already in use on ${MAX_DEVICES} devices. Email hello@justinmckinley.com if that's wrong.` });
    }
    record.devices.push(deviceId);
    await store.setJSON(parsed.code, record);
  }

  return json(200, {
    code: parsed.code,
    edition: 2000 + parsed.edition,
    stops: stops.map((s) => ({ ...s, id: `tds${parsed.edition}-${s.id}`, source: 'td-supply' })),
  });
};
