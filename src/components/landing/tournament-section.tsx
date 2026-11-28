import { Trophy } from 'lucide-react';

import { AutoplayToggle } from '@/components/landing/autoplay-toggle';
import { BRACKET_PLAYERS, BRACKET_SCRIPT } from '@/components/landing/landing-data';
import { useAutoplay } from '@/hooks/use-autoplay';
import { bracketAfter, champion } from '@/lib/landing-sim';
import { LandingArt } from '@/components/landing/landing-art';

const ROUND_LABELS = ['Cuartos de final', 'Semifinal', 'Final'];

/** Paso k = k cruces jugados; el último se queda para mostrar al campeón. */
const DURATIONS = [1200, ...BRACKET_SCRIPT.slice(0, -1).map(() => 1200), 3400];

export function TournamentSection() {
  const { ref, step, playing, canPause, toggle } = useAutoplay(DURATIONS);
  const bracket = bracketAfter(BRACKET_PLAYERS, BRACKET_SCRIPT, step);
  const winner = champion(bracket);
  const live = BRACKET_SCRIPT[step];

  return (
    <section id="torneo" className="alt">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="eyebrow">Paso 4 · Torneos con llave</div>
          <h2>La llave avanza sola, cruce por cruce.</h2>
          <p className="lede">
            En un torneo de eliminación directa, el ganador de cada cruce pasa a la siguiente ronda hasta llegar a
            la final. Aquí se ve cómo se va armando.
          </p>
          </div>
          <LandingArt name="landing/landing-torneos.webp" />
        </div>

        <div ref={ref} className="panel" style={{ marginTop: 32 }}>
          <div className="lab">Copa Miraflores · eliminación directa</div>
          <div className="bracket-labels" aria-hidden="true">
            {ROUND_LABELS.map((label) => (
              <div className="lab" key={label}>{label}</div>
            ))}
          </div>
          <div className="bracket" role="img" aria-label={winner ? `Torneo de ejemplo terminado: campeón ${winner}` : 'Torneo de ejemplo en juego'}>
            {ROUND_LABELS.map((label, round) => (
              <div className="col" key={label}>
                {Array.from({ length: bracket[round].length / 2 }, (_, match) => {
                  const decided = bracket[round + 1][match];
                  const isLive = live !== undefined && live[0] === round && live[1] === match;
                  return (
                    <div className={`match ${isLive ? 'live' : ''}`} key={match}>
                      {([0, 1] as const).map((side) => {
                        const name = bracket[round][match * 2 + side];
                        const state = name === null ? '' : decided === null ? '' : decided === name ? 'win' : 'lose';
                        return (
                          <div key={side} className={`slot ${state}`}>
                            {name ?? <span className="pending">Por definir</span>}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="champ-slot">
            {winner && (
              <div className="champ">
                <Trophy aria-hidden className="i" /> Campeón: {winner}
              </div>
            )}
          </div>
          {canPause && <AutoplayToggle playing={playing} onToggle={toggle} />}
        </div>
        <p className="note" style={{ marginTop: 14 }}>Jugadores de ejemplo. Los torneos los organizan los clubes con plan Enterprise.</p>
      </div>
    </section>
  );
}
