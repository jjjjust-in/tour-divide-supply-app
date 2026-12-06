// Which Passport must-dos the rider has stamped, by year: { 2027: { banff: <time> } }.
const KEY = 'tour-divide-must-dos';

type Stamps = Record<string, number>;

function readAll(): Record<string, Stamps> {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadMustDoStamps(year: number): Stamps {
  return readAll()[year] ?? {};
}

export function saveMustDoStamps(year: number, stamps: Stamps) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [year]: stamps }));
  } catch {
    // not critical
  }
}
