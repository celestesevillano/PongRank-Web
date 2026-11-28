import { useMemo } from 'react';

import { AutoplayToggle } from '@/components/landing/autoplay-toggle';
import { useAutoplay } from '@/hooks/use-autoplay';
import { demoReducer, initialDemo, isDeuce, serverFor, type DemoState, type Side } from '@/lib/demo-score';

const NAMES: Record<Side, string> = { A: 'Valeria M.', B: 'Diego R.' };

/** Un set completo: Valeria gana 11–8 y el saque va cambiando. */
const POINTS: readonly Side[] = [...'AABABBABAABBAABABAA'] as Side[];
/** Paso k = k puntos jugados; el último se queda para mostrar al ganador. */
const DURATIONS = [1000, ...POINTS.slice(0, -1).map(() => 650), 3400];

function stateAfter(count: number): DemoState {
  return POINTS.slice(0, count).reduce<DemoState>(
    (state, side) => demoReducer(state, { type: 'point', side }),
    initialDemo(),
  );
}

/**
 * Marcador de ejemplo que se juega solo mientras está en pantalla.
 * Usa las mismas reglas de la app (11 puntos, diferencia de 2, saque cada 2).
 * No guarda nada ni llama a la red.
 */
export function ScoreLive() {
  const { ref, step, playing, canPause, toggle } = useAutoplay(DURATIONS);
  const { now } = useMemo(() => stateAfter(Math.min(step, POINTS.length)), [step]);
  const server = serverFor(now);
  const lastPoint = step > 0 ? POINTS[Math.min(step, POINTS.length) - 1] : null;

  return (
    <div ref={ref} className="rounded-xl border border-line bg-card p-4 shadow-lift sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-[12px] font-bold tracking-[0.08em] text-accent-strong uppercase">
          Demostración
        </span>
        <p className="text-[12px] text-faint">Ejemplo animado: no se guarda ni cuenta para ningún ranking.</p>
      </div>

      <div
        className="mt-4 grid grid-cols-2 gap-3 sm:gap-4"
        role="img"
        aria-label="Ejemplo animado de un set de tenis de mesa que gana Valeria M. 11 a 8"
      >
        {(['A', 'B'] as const).map((side) => {
          const points = side === 'A' ? now.a : now.b;
          const serving = server === side && !now.winner;
          const won = now.winner === side;
          return (
            <div
              key={side}
              className={`rounded-lg border p-3 text-center transition-colors duration-200 sm:p-4 ${
                won ? 'border-win-line bg-win-soft' : 'border-line bg-canvas'
              }`}
            >
              <p className="flex min-h-6 items-center justify-center gap-2 text-[14px] font-semibold text-muted">
                {NAMES[side]}
                <span
                  className={`inline-flex items-center gap-1 rounded-full bg-ball-soft px-2 py-0.5 text-[11px] font-bold text-ball ${
                    serving ? '' : 'invisible'
                  }`}
                >
                  <span aria-hidden className="size-2 rounded-full bg-ball" />
                  Saca
                </span>
              </p>
              <p
                key={`${side}${points}${lastPoint === side ? 'p' : ''}`}
                className={`tnum my-2 text-[56px] leading-none font-extrabold text-ink sm:text-[72px] ${
                  lastPoint === side ? 'score-pop' : ''
                }`}
              >
                {points}
              </p>
              <p className="text-[12px] text-faint">
                Sets: <span className="tnum font-semibold text-muted">{side === 'A' ? now.sets.a : now.sets.b}</span>
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-3 min-h-14">
        {now.winner ? (
          <div className="set-done rounded-lg border border-win-line bg-win-soft px-4 py-3">
            <p className="text-[14px] font-semibold text-win">
              Set terminado · gana {NAMES[now.winner]} {Math.max(now.a, now.b)}–{Math.min(now.a, now.b)}
            </p>
          </div>
        ) : (
          <p className="px-1 py-2 text-[13px] leading-snug text-muted">
            {lastPoint ? `Último punto: ${NAMES[lastPoint]} · ` : 'Empieza el set · '}
            Se juega a 11 puntos con diferencia de 2 y el saque cambia cada 2 puntos
            {isDeuce(now) ? '; desde 10–10, en cada punto.' : '.'}
          </p>
        )}
      </div>

      {canPause && <AutoplayToggle playing={playing} onToggle={toggle} />}
    </div>
  );
}
