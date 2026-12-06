import { Smartphone } from 'lucide-react';

/** Covers the app when a phone is turned sideways. Shown and hidden by CSS (.portrait-lock). */
export function PortraitLock() {
  return (
    <div
      role="alert"
      className="portrait-lock fixed inset-0 z-[9999] flex-col items-center justify-center gap-4 bg-[#febc12] text-[#231F20] text-center px-8"
    >
      <Smartphone size={44} strokeWidth={1.75} aria-hidden="true" />
      <p className="font-display font-bold uppercase tracking-[-0.36px] text-[18px]">Turn your phone upright</p>
      <p className="text-[14px] text-[#231F20]/70">Tour Divide Supply only works in portrait.</p>
    </div>
  );
}
