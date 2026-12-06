import type { ResupplyKind } from '../types';
import { RESUPPLY_KINDS, RESUPPLY_KIND_ORDER } from '../utils/resupplyKind';

interface ResupplyKindToggleProps {
  value: ResupplyKind;
  onChange: (kind: ResupplyKind) => void;
  /** 'sm' for the town panel forms, 'md' for the add sheet */
  size?: 'sm' | 'md';
}

/** Two-way switch between Resupply (yellow) and Lodging (red). */
export function ResupplyKindToggle({ value, onChange, size = 'sm' }: ResupplyKindToggleProps) {
  const pad = size === 'md' ? 'px-4 py-2.5 text-[13px] md:text-sm rounded-lg border-2' : 'px-2 py-2 text-[11px] rounded border';
  return (
    <div role="radiogroup" aria-label="Kind" className="grid grid-cols-2 gap-1">
      {RESUPPLY_KIND_ORDER.map((kind) => {
        const { label, color, tint } = RESUPPLY_KINDS[kind];
        const active = value === kind;
        return (
          <button
            key={kind}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(kind)}
            className={`${pad} font-display font-medium uppercase tracking-[-0.2px] text-[#231F20] transition-colors touch-manipulation`}
            style={{ borderColor: color, backgroundColor: active ? color : tint, color: active && kind === 'lodging' ? '#fff' : undefined }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
