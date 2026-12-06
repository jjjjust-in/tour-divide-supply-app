import type { Resupply, ResupplyKind } from '../types';

/** Colors and labels for each kind of stop. Change a color here and it updates everywhere. */
/** `tab` is the short title used where three tabs share one row. */
export const RESUPPLY_KINDS: Record<ResupplyKind, { label: string; tab: string; color: string; tint: string }> = {
  resupply: { label: 'Resupply', tab: 'Resupply', color: '#febc12', tint: '#FFFAEB' },
  lodging: { label: 'Lodging', tab: 'Lodging', color: '#E8402F', tint: '#FDEDEB' },
};

export const RESUPPLY_KIND_ORDER: ResupplyKind[] = ['resupply', 'lodging'];

/** Entries saved before lodging existed have no kind, so they read as resupplies. */
export const kindOf = (r: Pick<Resupply, 'kind'>): ResupplyKind => r.kind ?? 'resupply';

/** Stand-ins older versions saved for empty fields. They count as not filled in. */
const EMPTY_STAND_INS = new Set(['hours unknown', 'no phone']);

/** A field's value to show, or '' when it was left empty. */
export const filled = (value: string | undefined): string => {
  const v = (value ?? '').trim();
  return EMPTY_STAND_INS.has(v.toLowerCase()) ? '' : v;
};

/** Trims every text field and drops stand-ins, so empty fields save as empty. */
export function cleanStop<T extends Partial<Pick<Resupply, 'name' | 'hours' | 'price' | 'phone' | 'address'>>>(stop: T): T {
  const out = { ...stop };
  for (const key of ['name', 'hours', 'price', 'phone', 'address'] as const) {
    if (typeof out[key] === 'string') out[key] = filled(out[key]) as T[typeof key];
  }
  return out;
}
