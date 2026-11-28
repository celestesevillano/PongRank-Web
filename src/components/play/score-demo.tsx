import { Plus, RotateCcw, Undo2 } from 'lucide-react';
import { useReducer } from 'react';

import { LandingButton } from '@/components/landing/landing-button';
import { demoReducer, initialDemo, isDeuce, serverFor, type Side } from '@/lib/demo-score';

const NAMES: Record<Side, string> = { A: 'Jugador A', B: 'Jugador B' };

/**
 * Demostracion del marcador. Es un ejemplo con nombres ilustrativos: vive
 * solo en este componente, funciona sin sesion y no crea ni modifica
 * partidas, estadisticas ni rating. No llama a la red.
 */
export function ScoreDemo() {
  const [{ now, past }, dispatch] = useReducer(demoReducer, undefined, initialDemo);
  const server = serverFor(now);
  const deuce = isDeuce(now) && !now.winner;

  const summary = now.winner
    ? `Set terminado: gana ${NAMES[now.winner]} ${Math.max(now.a, now.b)} a ${Math.min(now.a, now.b)}.`
    : `${NAMES.A} ${now.a}, ${NAMES.B} ${now.b}. Saca ${NAMES[server]}.`;

  return (
    <div className="rounded-xl border border-line bg-card p-4 shadow-lift sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-[12px] font-bold tracking-[0.08em] text-accent-strong uppercase">
          Demostración
        </span>
        <p className="text-[12px] text-faint">Ejemplo: no se guarda ni cuenta para ningún ranking.</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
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
                {/* El indicador de saque se queda en el DOM para no mover nada */}
                <span
                  key={serving ? `s${now.a + now.b}` : 'n'}
                  className={`inline-flex items-center gap-1 rounded-full bg-ball-soft px-2 py-0.5 text-[11px] font-bold text-ball ${
                    serving ? 'serve-in' : 'invisible'
                  }`}
                  aria-hidden={!serving}
                >
                  <span aria-hidden className="size-2 rounded-full bg-ball" />
                  Saca
                </span>
              </p>
              <p
                key={`${side}${points}`}
                className="score-pop tnum my-2 text-[56px] leading-none font-extrabold text-ink sm:text-[72px]"
              >
                {points}
              </p>
              <p className="text-[12px] text-faint">
                Sets: <span className="tnum font-semibold text-muted">{side === 'A' ? now.sets.a : now.sets.b}</span>
              </p>
              <LandingButton
                onClick={() => dispatch({ type: 'point', side })}
                disabled={now.winner !== null}
                icon={Plus}
                aria-label={`Sumar punto a ${NAMES[side]}`}
                className="mt-3 w-full"
              >
                Punto
              </LandingButton>
            </div>
          );
        })}
      </div>

      <div className="mt-3 min-h-14">
        {now.winner ? (
          <div className="set-done flex flex-wrap items-center justify-between gap-2 rounded-lg border border-win-line bg-win-soft px-4 py-3">
            <p className="text-[14px] font-semibold text-win">
              Set terminado · gana {NAMES[now.winner]} {Math.max(now.a, now.b)}–{Math.min(now.a, now.b)}
            </p>
            <LandingButton onClick={() => dispatch({ type: 'newSet' })} className="min-h-10">
              Iniciar otro set
            </LandingButton>
          </div>
        ) : (
          <p className="px-1 py-2 text-[13px] leading-snug text-muted">
            Set a 11 puntos con diferencia de 2. El saque cambia cada 2 puntos
            {deuce ? ' y, desde 10–10, en cada punto: ahora toca de a uno.' : ' y, desde 10–10, en cada punto.'}
          </p>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <LandingButton
          variant="secondary"
          onClick={() => dispatch({ type: 'undo' })}
          disabled={past.length === 0}
          icon={Undo2}
        >
          Deshacer
        </LandingButton>
        <LandingButton
          variant="secondary"
          onClick={() => dispatch({ type: 'reset' })}
          disabled={past.length === 0 && now.sets.a + now.sets.b === 0}
          icon={RotateCcw}
        >
          Reiniciar
        </LandingButton>
      </div>

      {/* Texto para lectores de pantalla: solo cambia cuando cambia el marcador */}
      <p role="status" aria-live="polite" className="sr-only">{summary}</p>
    </div>
  );
}
