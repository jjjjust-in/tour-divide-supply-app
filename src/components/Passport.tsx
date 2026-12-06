import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, X } from 'lucide-react';
import navBgPattern from 'figma:asset/53e87b274f9e9eae37a672b63e5feb2e3c44276d.png';
import { MUST_DOS, type MustDo } from '../data/mustDos';
import { loadMustDoStamps, saveMustDoStamps } from '../utils/mustDos';
import { rideMile, type RideDirection } from '../utils/direction';
import { formatNumber } from '../utils/measurements';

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
  direction: RideDirection;
  /** Opens the Your Ride page (numbers and recap) */
  onOpenRide: () => void;
}

const dots = { backgroundImage: `url(${navBgPattern})`, backgroundSize: '300px 300px', backgroundPosition: 'center' };
const doneAt = (t: number) =>
  new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

// Passport: a closed dropdown on the Journal page. Inside, a sheet of nine
// must-do stamps (done ones fill with the dot pattern) and the button to that
// year's ride. Tapping a stamp opens its detail sheet, where it's marked done.
export function Passport({ year, direction, onOpenRide }: PassportProps) {
  const [open, setOpen] = useState(false);
  const [stamps, setStamps] = useState(() => loadMustDoStamps(year));
  const [detailId, setDetailId] = useState<string | null>(null);

  // A new year is a new passport
  useEffect(() => setStamps(loadMustDoStamps(year)), [year]);

  const toggle = (id: string) => {
    const next = { ...stamps };
    if (next[id]) delete next[id];
    else next[id] = Date.now();
    setStamps(next);
    saveMustDoStamps(year, next);
  };

  const done = MUST_DOS.filter((m) => stamps[m.id]).length;
  const detail = MUST_DOS.find((m) => m.id === detailId) ?? null;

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
          {/* Not done: an icon square with the name above. Done: a perforated stamp filled with the dot pattern */}
          <ul className="grid grid-cols-3 gap-x-2 gap-y-3 p-0.5" aria-label={`Divide must-dos, ${done} of ${MUST_DOS.length} done`}>
            {MUST_DOS.map((m) => {
              const isDone = !!stamps[m.id];
              return (
                <li key={m.id} className="flex">
                  <button
                    onClick={() => setDetailId(m.id)}
                    aria-haspopup="dialog"
                    aria-label={`${m.name}${isDone ? ', done' : ''}`}
                    className={`w-full touch-manipulation ${isDone ? 'stamp-edge' : ''}`}
                  >
                    {isDone ? (
                      <span
                        className="stamp-perf flex aspect-[3/4] flex-col items-center justify-between text-center px-2 py-3 text-[#231F20]"
                        style={dots}
                      >
                        <span className="font-display font-bold uppercase text-[11px] leading-[1.1] tracking-[-0.2px]">{m.name}</span>
                        <img src={artFor(m.id)} alt="" className="w-[70%] max-w-[64px] aspect-square object-contain" />
                        <span className="text-[10px] leading-tight text-[#231F20]/60">{m.where}</span>
                      </span>
                    ) : (
                      // Same 3:4 footprint as a stamp; the square is a touch narrower so a three-line name fits above it
                      <span className="flex aspect-[3/4] flex-col items-center text-center text-[#231F20]">
                        <span className="flex-1 min-h-0 flex items-end justify-center pb-1.5 font-display font-bold uppercase text-[11px] leading-[1.1] tracking-[-0.2px]">
                          {m.name}
                        </span>
                        <span className="aspect-square w-[84%] shrink-0 flex items-center justify-center border-2 border-[#40C8EF] bg-white hover:bg-[#F5FCFF] transition-colors">
                          <img src={artFor(m.id)} alt="" className="w-[62%] aspect-square object-contain" />
                        </span>
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            onClick={onOpenRide}
            className="w-full h-11 border-2 border-[#40C8EF] bg-white text-[#40C8EF] px-4 rounded-lg hover:bg-[#F5FCFF] transition-colors"
          >
            <span className="uppercase font-display font-medium tracking-[-0.36px] text-[13px] md:text-sm">Your {year} Ride</span>
          </button>
        </div>
      )}

      {detail && (
        <StampSheet
          item={detail}
          mile={rideMile(detail.mile, direction)}
          doneAtTime={stamps[detail.id] ?? null}
          onToggle={() => toggle(detail.id)}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  );
}

function StampSheet({
  item,
  mile,
  doneAtTime,
  onToggle,
  onClose,
}: {
  item: MustDo;
  mile: number;
  doneAtTime: number | null;
  onToggle: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Portal to <body> so the page transition's layer can't put the nav on top of it
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stamp-title"
        className="relative w-full max-w-lg bg-white rounded-t-2xl shadow-2xl px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-2 top-2 w-11 h-11 flex items-center justify-center text-black/60 hover:text-black transition-colors touch-manipulation"
        >
          <X size={22} />
        </button>

        <div className="flex gap-4 items-start pr-8">
          {/* The stamp itself, small */}
          <span className="stamp-edge shrink-0 w-[72px]">
            <span
              className="stamp-perf flex aspect-[3/4] flex-col items-center justify-center gap-1 p-2 bg-white"
              style={doneAtTime ? dots : undefined}
            >
              <span className="font-display font-bold uppercase text-[8px] leading-[1.1] text-center text-[#231F20]">{item.name}</span>
              <img src={artFor(item.id)} alt="" className="w-[60%] aspect-square object-contain" />
            </span>
          </span>
          <div className="min-w-0 pt-1">
            <h2 id="stamp-title" className="font-display font-bold uppercase text-[20px] leading-[1.1] tracking-[-0.36px] text-black">
              {item.name}
            </h2>
            <p className="mt-1 font-display font-medium uppercase text-[12px] tracking-[-0.2px] text-black/60">
              {item.where} · Mile {formatNumber(mile)}
            </p>
          </div>
        </div>

        <p className="mt-4 font-display font-bold text-[15px] leading-snug text-[#231F20]">{item.tagline}</p>
        <p className="mt-1 text-[15px] leading-relaxed text-[#231F20]">{item.about}</p>

        <div className="mt-5 space-y-2">
          {doneAtTime ? (
            <>
              <p className="text-[13px] text-[#231F20]/70">Done {doneAtTime && doneAt(doneAtTime)}</p>
              <button
                onClick={onToggle}
                className="w-full h-12 border-2 border-[#40C8EF] bg-white text-[#40C8EF] rounded-lg hover:bg-[#F5FCFF] transition-colors font-display font-medium uppercase text-[13px] tracking-[-0.2px]"
              >
                Undo
              </button>
            </>
          ) : (
            <button
              onClick={onToggle}
              className="w-full h-12 bg-[#40C8EF] text-white rounded-lg hover:bg-[#00B6EB] transition-colors font-display font-medium uppercase text-[13px] tracking-[-0.2px]"
            >
              Mark as done
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
