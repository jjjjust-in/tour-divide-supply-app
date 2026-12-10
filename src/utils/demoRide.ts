import { DEMO_2026 } from '../data/demo2026';
import { loadMustDoStamps, saveMustDoStamps } from './mustDos';

// Loads Justin's 2026 ride into this phone's app for demos: a saved finish on
// the stopwatch with its state splits, and the Passport stamped on the days he
// got there. Only in demo builds (VITE_DEMO=true); clearing takes back only
// what loading added.

export const DEMO_ENABLED = import.meta.env.VITE_DEMO === 'true';
const DEMO_TIMER_ID = 'demo-2026';

type Timer = { id: string; title: string; time: number; savedAt: number; type: 'finish' | 'scratch'; laps: { title: string; time: number; recordedAt: number }[] };

function readTimers(): Timer[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('saved-timers') ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isDemoLoaded(): boolean {
  return readTimers().some((t) => t.id === DEMO_TIMER_ID);
}

export function loadDemoRide() {
  const d = DEMO_2026;
  const timer: Timer = {
    id: DEMO_TIMER_ID,
    title: d.title,
    time: d.finish - d.start,
    savedAt: d.finish,
    type: 'finish',
    laps: d.states.map((s) => ({ title: s.title, time: s.at - d.start, recordedAt: s.at })),
  };
  try {
    localStorage.setItem('saved-timers', JSON.stringify([timer, ...readTimers().filter((t) => t.id !== DEMO_TIMER_ID)]));
  } catch {
    // storage full or blocked
  }
  saveMustDoStamps(d.year, { ...loadMustDoStamps(d.year), ...d.stamps });
}

export function clearDemoRide() {
  try {
    localStorage.setItem('saved-timers', JSON.stringify(readTimers().filter((t) => t.id !== DEMO_TIMER_ID)));
  } catch {
    // ignore
  }
  const stamps = loadMustDoStamps(DEMO_2026.year);
  for (const [id, t] of Object.entries(DEMO_2026.stamps)) if (stamps[id] === t) delete stamps[id];
  saveMustDoStamps(DEMO_2026.year, stamps);
}
