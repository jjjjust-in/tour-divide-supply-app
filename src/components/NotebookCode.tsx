import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { Resupply } from '../types';
import { formatCode, isCompleteCode, redeemCode, type Unlock } from '../utils/unlock';

interface NotebookCodeProps {
  unlock: Unlock | null;
  onUnlocked: (unlock: Unlock, stops: Resupply[]) => void;
}

/** About page section: enter the code printed in a TD Supply notebook. */
export function NotebookCode({ unlock, onUnlocked }: NotebookCodeProps) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (value: string) => {
    setBusy(true);
    setMessage(null);
    const result = await redeemCode(value);
    setBusy(false);
    if (result.ok) {
      setCode('');
      onUnlocked(result.unlock, result.stops);
    } else {
      setMessage(result.message);
    }
  };

  return (
    <div className="w-full">
      <div className="flex gap-[10px] items-center justify-center pb-[12px]">
        <p className="font-display font-bold text-[#40c8ef] text-[18px] tracking-[-0.36px] uppercase whitespace-nowrap">Notebook Code</p>
      </div>
      <div className="bg-white relative w-full px-6 py-5 space-y-3">
        <div aria-hidden="true" className="absolute border border-[#40c8ef] inset-0 pointer-events-none" />
        {unlock ? (
          <>
            <p className="text-[14px] text-[#231f20] leading-relaxed">
              Your {unlock.edition} resupply and lodging stops are unlocked and saved on this phone.
            </p>
            <p className="font-display font-medium text-[12px] uppercase tracking-tight text-[#231f20]/60">{unlock.code}</p>
            <button
              onClick={() => submit(unlock.code)}
              disabled={busy}
              className="relative flex items-center gap-2 text-[13px] text-[#231f20] underline underline-offset-2 disabled:opacity-50"
            >
              {busy && <Loader2 size={14} className="animate-spin" />}
              Download the stops again
            </button>
            <p className="text-[12px] text-[#231f20]/60">Stops you&apos;ve edited or added yourself stay as they are.</p>
          </>
        ) : (
          <form
            className="relative space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (isCompleteCode(code) && !busy) submit(code);
            }}
          >
            <label htmlFor="notebook-code" className="block text-[14px] text-[#231f20] leading-relaxed">
              Every TD Supply notebook comes with a code that unlocks Justin&apos;s resupply and lodging stops for the whole route.
            </label>
            <div className="flex gap-2">
              <input
                id="notebook-code"
                value={code}
                onChange={(e) => {
                  setCode(formatCode(e.target.value));
                  setMessage(null);
                }}
                placeholder="TD27-XXXXX-XXXXX"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                className="flex-1 min-w-0 bg-white border-2 border-[#40C8EF] rounded-lg px-3 py-2.5 text-[16px] tracking-wide font-display uppercase text-black placeholder:text-black/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40C8EF]/40"
              />
              <button
                type="submit"
                disabled={!isCompleteCode(code) || busy}
                className="shrink-0 bg-[#40C8EF] text-white px-4 rounded-lg font-display font-medium uppercase text-[13px] tracking-[-0.2px] disabled:opacity-40 flex items-center gap-1.5"
              >
                {busy && <Loader2 size={14} className="animate-spin" />}
                Unlock
              </button>
            </div>
            {message && (
              <p role="alert" className="text-[13px] text-[#E8402F]">
                {message}
              </p>
            )}
            <p className="text-[12px] text-[#231f20]/60">Unlock once with signal. The stops stay on your phone and work offline.</p>
          </form>
        )}
      </div>
    </div>
  );
}
