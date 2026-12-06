import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import navBgPattern from 'figma:asset/53e87b274f9e9eae37a672b63e5feb2e3c44276d.png';
import { MUST_DOS } from '../data/mustDos';
import { loadMustDoStamps, saveMustDoStamps } from '../utils/mustDos';

import placeholderArt from '../assets/passport-placeholder.svg';

// Stamp artwork: src/assets/passport/<id>.svg, picked up automatically.
// Stamps without their own file use the placeholder.
const OWN_ART: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/passport/*.svg', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [
    path.split('/').pop()!.replace(/\.svg$/, ''),
    url as string,
  ]),
);
const artFor = (id: string) => OWN_ART[id] ?? placeholderArt;

interface PassportProps {
  year: number;
  /** Opens the Your Ride page (numbers and recap) */
  onOpenRide: () => void;
}

// The sheet's perforated lines, drawn once over the 3 x 3 grid so every seam
// is one line centered between two stamps. Same grid as .stamp-perf: each
// stamp is 60 x 80 with a hole (radius 3.3) every 10 units on its edges.
// Lines and hole arcs are drawn only around done stamps: between two done
// stamps a hole is a full circle, next to an empty spot or the sheet's edge
// only the part biting into the done stamp. All nine done = the full sheet.
function sheetPath(done: boolean[]): string {
  const W = 180, H = 240, CW = 60, CH = 80, S = 10, R = 3.3;
  const isDone = (col: number, row: number) => col >= 0 && col < 3 && row >= 0 && row < 3 && done[row * 3 + col];
  const pt = (cx: number, cy: number, deg: number) =>
    [cx + R * Math.cos((deg * Math.PI) / 180), cy + R * Math.sin((deg * Math.PI) / 180)].map((n) => +n.toFixed(2));
  // Clockwise quarter arc around a hole (0 = east, 90 = south)
  const arc = (cx: number, cy: number, from: number) => {
    const [x0, y0] = pt(cx, cy, from);
    const [x1, y1] = pt(cx, cy, from + 90);
    return `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}`;
  };
  let d = '';
  // Straight runs between holes, on any edge with a done stamp on either side
  for (let x = 0; x <= W; x += CW)
    for (let y = 0; y < H; y += S) {
      const row = Math.floor(y / CH);
      if (isDone(x / CW - 1, row) || isDone(x / CW, row)) d += `M${x} ${y + R}V${y + S - R}`;
    }
  for (let y = 0; y <= H; y += CH)
    for (let x = 0; x < W; x += S) {
      const col = Math.floor(x / CW);
      if (isDone(col, y / CH - 1) || isDone(col, y / CH)) d += `M${x + R} ${y}H${x + S - R}`;
    }
  // Holes: a quarter arc into each done stamp that touches the hole
  const holes = new Set<string>();
  for (let x = 0; x <= W; x += CW) for (let y = 0; y <= H; y += S) holes.add(`${x},${y}`);
  for (let y = 0; y <= H; y += CH) for (let x = 0; x <= W; x += S) holes.add(`${x},${y}`);
  holes.forEach((h) => {
    const [x, y] = h.split(',').map(Number);
    const right = Math.floor(x / CW), left = Math.ceil(x / CW) - 1;
    const below = Math.floor(y / CH), above = Math.ceil(y / CH) - 1;
    if (isDone(right, below)) d += arc(x, y, 0);
    if (isDone(left, below)) d += arc(x, y, 90);
    if (isDone(left, above)) d += arc(x, y, 180);
    if (isDone(right, above)) d += arc(x, y, 270);
  });
  return d;
}

const dots = { backgroundImage: `url(${navBgPattern})`, backgroundSize: '300px 300px', backgroundPosition: 'center' };
const stampDay = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// Passport: a closed dropdown on the Journal page. Inside, a sheet of nine
// must-do stamps (done ones fill with the dot pattern) and the button to that
// year's ride. Tap a square to stamp it; tap a stamp to take it back.
export function Passport({ year, onOpenRide }: PassportProps) {
  const [open, setOpen] = useState(false);
  const [stamps, setStamps] = useState(() => loadMustDoStamps(year));
  const reduceMotion = useReducedMotion();

  // A new year is a new passport
  useEffect(() => setStamps(loadMustDoStamps(year)), [year]);

  const save = (next: Record<string, number>) => {
    setStamps(next);
    saveMustDoStamps(year, next);
  };
  // A tap stamps; un-stamping takes a long press so a stray tap can't undo one
  const stamp = (id: string) => {
    if (!stamps[id]) save({ ...stamps, [id]: Date.now() });
  };
  const unstamp = (id: string) => {
    if (!stamps[id]) return;
    const next = { ...stamps };
    delete next[id];
    save(next);
  };
  const HOLD_MS = 600;
  const hold = useRef<{ timer: number; fired: boolean }>({ timer: 0, fired: false });
  const startHold = (id: string) => {
    window.clearTimeout(hold.current.timer);
    hold.current.fired = false;
    if (!stamps[id]) return;
    hold.current.timer = window.setTimeout(() => {
      hold.current.fired = true;
      navigator.vibrate?.(15);
      unstamp(id);
    }, HOLD_MS);
  };
  const endHold = () => window.clearTimeout(hold.current.timer);

  const done = MUST_DOS.filter((m) => stamps[m.id]).length;
  const sheet = useMemo(() => sheetPath(MUST_DOS.map((m) => !!stamps[m.id])), [stamps]);

  return (
    <div className="border-2 border-[#40C8EF] rounded-lg bg-white overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="passport-panel"
        className="w-full h-10 flex items-center gap-2 px-4 text-[#40C8EF] hover:bg-[#F5FCFF] transition-colors"
      >
        <span className="flex-1 text-left uppercase font-display font-medium tracking-[-0.36px] text-[13px] md:text-sm">Passport</span>
        <span className="font-display font-medium text-[13px] tabular-nums">{done}/{MUST_DOS.length}</span>
        <ChevronDown size={18} className={`motion-safe:transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div id="passport-panel" className="border-t-2 border-[#40C8EF] p-2 space-y-2">
          {/* A sheet of stamps: no gaps, so the perforations meet */}
          {/* A sheet of stamps, no gaps. Not done: an icon square with the name above.
              Done: a stamp filled with the dot pattern, perforations drawn on the layer above */}
          <div className="relative p-px">
            <ul className="grid grid-cols-3" aria-label={`Divide must-dos, ${done} of ${MUST_DOS.length} done`}>
              {MUST_DOS.map((m) => {
                const isDone = !!stamps[m.id];
                return (
                  <li key={m.id}>
                    <motion.button
                      onClick={() => {
                        // The click that ends a long press shouldn't stamp it again
                        if (hold.current.fired) {
                          hold.current.fired = false;
                          return;
                        }
                        stamp(m.id);
                      }}
                      onPointerDown={() => startHold(m.id)}
                      onPointerUp={endHold}
                      onPointerLeave={endHold}
                      onPointerCancel={endHold}
                      onContextMenu={(e) => e.preventDefault()}
                      onKeyDown={(e) => {
                        if (e.key === 'Delete' || e.key === 'Backspace') unstamp(m.id);
                      }}
                      aria-pressed={isDone}
                      aria-description={isDone ? 'Press and hold to remove the stamp' : undefined}
                      aria-label={m.name}
                      whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                      className="block w-full touch-manipulation select-none [-webkit-touch-callout:none]"
                    >
                      {isDone ? (
                        // Stamped: lands with a quick thunk
                        <motion.span
                          initial={reduceMotion ? false : { scale: 1.18, rotate: -5, opacity: 0 }}
                          animate={{ scale: 1, rotate: 0, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                          className="stamp-perf flex aspect-[3/4] flex-col items-center justify-between text-center px-2 pt-4 pb-2.5 text-[#231F20]"
                          style={dots}
                        >
                          <span className="font-display font-bold uppercase text-[10px] leading-[1.1] tracking-[-0.2px]">{m.name}</span>
                          <img src={artFor(m.id)} alt="" draggable={false} className="w-[58%] max-w-[54px] aspect-square object-contain" />
                          <span className="font-display font-medium uppercase text-[9px] leading-tight text-black">{stampDay(stamps[m.id])}</span>
                        </motion.span>
                      ) : (
                        // Laid out exactly like a done stamp (same padding, name, art box and a hidden place line),
                        // so the artwork sits at the same size and spot; the square frames it
                        <span className="flex aspect-[3/4] flex-col items-center justify-between text-center px-2 pt-4 pb-2.5 text-[#231F20]">
                          <span className="font-display font-bold uppercase text-[10px] leading-[1.1] tracking-[-0.2px]">{m.name}</span>
                          <span className="relative w-[58%] max-w-[54px] aspect-square">
                            <span aria-hidden="true" className="absolute -inset-[3px] rounded-md border-2 border-[#40C8EF] bg-white" />
                            <img src={artFor(m.id)} alt="" draggable={false} className="relative w-full h-full object-contain" />
                          </span>
                          <span aria-hidden="true" className="invisible font-display font-medium uppercase text-[9px] leading-tight">Jun 1, 2027</span>
                        </span>
                      )}
                    </motion.button>
                  </li>
                );
              })}
            </ul>
            <svg aria-hidden="true" viewBox="0 0 180 240" preserveAspectRatio="none" className="absolute inset-px w-[calc(100%-2px)] h-[calc(100%-2px)] pointer-events-none overflow-visible">
              <path d={sheet} fill="none" stroke="#40C8EF" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <p className="text-center text-[12px] text-[#231F20]/60">Tap to stamp. Press and hold a stamp to remove it.</p>
          <button
            onClick={onOpenRide}
            className="w-full h-11 border-2 border-[#40C8EF] bg-white text-[#40C8EF] px-4 rounded-lg hover:bg-[#F5FCFF] transition-colors"
          >
            <span className="uppercase font-display font-medium tracking-[-0.36px] text-[13px] md:text-sm">Your {year} Ride</span>
          </button>
        </div>
      )}

    </div>
  );
}
