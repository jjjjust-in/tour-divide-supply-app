import { useEffect, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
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
          <ul className="grid grid-cols-3 gap-1.5" aria-label={`Divide must-dos, ${done} of ${MUST_DOS.length} stamped`}>
            {MUST_DOS.map((m) => {
              const at = stamps[m.id];
              return (
                <li key={m.id}>
                  <button
                    onClick={() => toggle(m.id)}
                    aria-pressed={!!at}
                    className={`w-full aspect-square rounded-md border-2 border-[#40C8EF] p-1.5 flex flex-col items-center justify-center text-center gap-1 transition-colors touch-manipulation ${
                      at ? 'bg-[#40C8EF] text-white' : 'bg-white text-[#231F20] hover:bg-[#F5FCFF]'
                    }`}
                  >
                    <span className="font-display font-bold uppercase text-[11px] leading-[1.1] tracking-[-0.2px]">{m.name}</span>
                    {at ? (
                      <span className="flex items-center gap-0.5 font-display font-medium uppercase text-[10px]">
                        <Check size={11} strokeWidth={3} aria-hidden="true" />
                        {stampDate(at)}
                      </span>
                    ) : (
                      <span className="text-[10px] leading-tight text-[#231F20]/55">{m.where}</span>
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
    </div>
  );
}
