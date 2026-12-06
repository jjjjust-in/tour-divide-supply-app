import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { MUST_DOS } from '../data/mustDos';
import { loadMustDoStamps, saveMustDoStamps } from '../utils/mustDos';

interface PassportProps {
  year: number;
  /** Opens the Your Ride page (numbers and recap) */
  onOpenRide: () => void;
}

const stampDate = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

// Passport: a closed dropdown on the Journal page. Inside, the nine Divide
// must-dos to stamp by tapping, then the button to that year's ride.
export function Passport({ year, onOpenRide }: PassportProps) {
  const [open, setOpen] = useState(false);
  const [stamps, setStamps] = useState(() => loadMustDoStamps(year));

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
          <ul className="grid grid-cols-3 gap-2 p-0.5" aria-label={`Divide must-dos, ${done} of ${MUST_DOS.length} stamped`}>
            {MUST_DOS.map((m) => {
              const at = stamps[m.id];
              return (
                <li key={m.id}>
                  <button
                    onClick={() => toggle(m.id)}
                    aria-pressed={!!at}
                    aria-label={`${m.name}, ${m.where}${at ? `, stamped ${stampDate(at)}` : ''}`}
                    className="stamp-edge block w-full touch-manipulation"
                  >
                    {/* A vertical postage stamp: perforated edge, inner frame, postmark once stamped */}
                    <span
                      className={`stamp-perf relative block aspect-[3/4] p-[5px] transition-colors ${
                        at ? 'bg-[#40C8EF] text-white' : 'bg-white text-[#231F20] hover:bg-[#F5FCFF]'
                      }`}
                    >
                      <span
                        className={`relative h-full flex flex-col items-center justify-between text-center px-1 py-2 border overflow-hidden ${
                          at ? 'border-white/70' : 'border-[#40C8EF]'
                        }`}
                      >
                        <span className="font-display font-bold uppercase text-[11px] leading-[1.1] tracking-[-0.2px]">{m.name}</span>
                        {/* Once stamped, the postmark takes the place line's spot */}
                        <span className={`text-[10px] leading-tight text-[#231F20]/55 ${at ? 'invisible' : ''}`}>{m.where}</span>
                        {at && (
                          <span
                            aria-hidden="true"
                            className="absolute left-1/2 top-[68%] w-[60%] aspect-square -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full border-2 border-white flex flex-col items-center justify-center font-display font-bold uppercase leading-none text-white"
                          >
                            <span className="text-[11px]">{stampDate(at)}</span>
                            <span className="text-[8px] mt-0.5 opacity-80">{new Date(at).getFullYear()}</span>
                          </span>
                        )}
                      </span>
                    </span>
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
    </div>
  );
}
