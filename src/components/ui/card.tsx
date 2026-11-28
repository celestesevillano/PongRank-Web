import type { HTMLAttributes } from 'react';

type CardProps = HTMLAttributes<HTMLDivElement> & {
  /** Añade elevación. Solo para lo que flota sobre el resto. */
  raised?: boolean;
  /** Barra de acento a la izquierda, como la marca de un marcador. */
  tick?: 'brand' | 'accent' | 'win' | 'loss' | 'ball' | 'gold';
};

const TICKS = {
  brand: 'before:bg-brand',
  accent: 'before:bg-accent',
  win: 'before:bg-win',
  loss: 'before:bg-loss',
  ball: 'before:bg-ball',
  gold: 'before:bg-gold',
} as const;

export function Card({ className = '', raised = false, tick, ...rest }: CardProps) {
  /* Sin reaccion al cursor: una tarjeta que se mueve sin llevar a
     ninguna parte parece pulsable y no lo es. Lo que si lo es anade
     la clase lift desde fuera. */
  const base = 'relative rounded-lg border border-line bg-card p-4';
  const lift = raised ? 'shadow-lift' : 'shadow-card';
  const mark = tick
    ? `overflow-hidden before:absolute before:inset-y-0 before:left-0 before:w-[3px] ${TICKS[tick]}`
    : '';
  return <div {...rest} className={`${base} ${lift} ${mark} ${className}`} />;
}

/** Cabecera de tarjeta: título a la izquierda, acción a la derecha. */
export function CardHead({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="truncate text-[17px] font-bold text-ink">{title}</h2>
        {hint && <p className="mt-0.5 text-[13px] text-muted">{hint}</p>}
      </div>
      {children}
    </div>
  );
}
