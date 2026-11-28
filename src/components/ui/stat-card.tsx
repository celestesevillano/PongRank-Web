import type { LucideIcon } from 'lucide-react';

type StatCardProps = {
  label: string;
  value: string | number;
  /** Unidad o sufijo pequeño junto a la cifra: «pts», «m/s». */
  unit?: string;
  /** Variación respecto al dato anterior. Positivo verde, negativo rojo. */
  delta?: number | null;
  icon?: LucideIcon;
  tone?: 'ink' | 'brand' | 'accent' | 'win' | 'gold';
};

const TONES = {
  ink: 'text-ink',
  brand: 'text-brand',
  accent: 'text-accent',
  win: 'text-win',
  gold: 'text-gold',
} as const;

export function StatCard({ label, value, unit, delta, icon: Icon, tone = 'ink' }: StatCardProps) {
  return (
    <div className="lift relative rounded-lg border border-line bg-card px-4 py-3.5 shadow-card">
      <div className="flex items-center gap-1.5">
        {Icon && <Icon aria-hidden className="size-3.5 text-faint" />}
        <p className="text-[11px] font-bold tracking-[0.07em] text-muted uppercase">{label}</p>
      </div>

      <div className="mt-1.5 flex items-baseline gap-1.5">
        <p className={`tnum count-in text-[30px] leading-none font-extrabold ${TONES[tone]}`}>{value}</p>
        {unit && <span className="text-[13px] font-semibold text-faint">{unit}</span>}
        {delta !== undefined && delta !== null && delta !== 0 && (
          <span
            className={`tnum ml-auto text-[13px] font-bold ${delta > 0 ? 'text-win' : 'text-loss'}`}
          >
            {delta > 0 ? '+' : ''}
            {delta}
          </span>
        )}
      </div>
    </div>
  );
}
