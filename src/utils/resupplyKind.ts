import type { Resupply, ResupplyKind } from '../types';

/** Colors and labels for each kind of stop. Change a color here and it updates everywhere. */
/** `tab` is the short title used where three tabs share one row. */
export const RESUPPLY_KINDS: Record<ResupplyKind, { label: string; tab: string; color: string; tint: string }> = {
  resupply: { label: 'Resupply', tab: 'Supply', color: '#febc12', tint: '#FFFAEB' },
  lodging: { label: 'Lodging', tab: 'Lodging', color: '#E8402F', tint: '#FDEDEB' },
};

export const RESUPPLY_KIND_ORDER: ResupplyKind[] = ['resupply', 'lodging'];

/** Entries saved before lodging existed have no kind, so they read as resupplies. */
export const kindOf = (r: Pick<Resupply, 'kind'>): ResupplyKind => r.kind ?? 'resupply';
