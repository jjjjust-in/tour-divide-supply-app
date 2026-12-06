export interface Town {
  id: string;
  name: string;
  state: string;
  mileage: number;
  elevation: number;
  position: { x: number; y: number };
  population: number;
  funFacts: [string, string, string];
}

export interface Note {
  id: string;
  townId: string;
  content: string;
  imageUrl?: string;
  timestamp: number;
  isShared?: boolean;
  author?: string;
}

export interface JournalEntry {
  id: string;
  townId?: string;
  content: string;
  timestamp: number;
  imageUrl?: string;
}

/** Resupplies are yellow, lodging is red. Saved entries without a kind are resupplies. */
export type ResupplyKind = 'resupply' | 'lodging';

export interface Resupply {
  id: string;
  townId: string;
  kind?: ResupplyKind;
  /** 'td-supply' for stops unlocked with a notebook code; absent for the rider's own */
  source?: 'td-supply';
  name: string;
  hours: string;
  /** Lodging only, e.g. "$80-120" */
  price?: string;
  phone: string;
  address: string;
  timestamp: number;
}

export interface Resource {
  id: string;
  type: 'gpx' | 'reroute' | 'note';
  title: string;
  description: string;
  timestamp: number;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  isPushed?: boolean;
}
