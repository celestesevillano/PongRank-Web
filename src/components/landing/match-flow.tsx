import { useEffect, useState } from 'react';

import { AutoplayToggle } from '@/components/landing/autoplay-toggle';
import { useAutoplay } from '@/hooks/use-autoplay';
import { useCountUp } from '@/hooks/use-count-up';
import { ratingDelta } from '@/lib/landing-sim';
import { LandingArt } from '@/components/landing/landing-art';

type Stage = 'report' | 'pending' | 'confirmed' | 'disputed';
type Beat = { stage: Stage; scenario: 'agree' | 'differ' };

/** Dos historias seguidas: una donde el rival confirma y otra donde discrepa. */
const STORY: readonly Beat[] = [
  { scenario: 'agree', stage: 'report' },
  { scenario: 'agree', stage: 'pending' },
  { scenario: 'agree', stage: 'confirmed' },
  { scenario: 'differ', stage: 'report' },
  { scenario: 'differ', stage: 'pending' },
  { scenario: 'differ', stage: 'disputed' },
];
const DURATIONS = [2600, 2200, 3600, 2600, 2200, 3600] as const;

const STEPS = ['Tú reportas', 'Tu rival responde', 'Se actualiza tu ranking'];
const RIVAL = 'Diego R.';

function stepClass(index: number, stage: Stage) {
  if (stage === 'report') return index === 0 ? 'step on' : 'step';
  if (index === 0) return 'step done';
  if (stage === 'pending') return index === 1 ? 'step on' : 'step';
  return `step ${stage === 'confirmed' ? 'done' : 'warn'}`;
}

function RatingLine({ from, to }: { from: number; to: number }) {
  const [target, setTarget] = useState(from);
  useEffect(() => {
    const id = window.setTimeout(() => setTarget(to), 450);
    return () => window.clearTimeout(id);
  }, [to]);
  const shown = useCountUp(target, 900);
  const delta = to - from;
  return (
    <div className="rating-line">
      <span className="rt tnum">{shown}</span>
      {delta !== 0 && (
        <span className={`delta ${delta > 0 ? 'pos' : 'neg'}`}>
          {delta > 0 ? '+' : ''}
          {delta}
        </span>
      )}
    </div>
  );
}

export function MatchFlow({ rating }: { rating: number }) {
  const { ref, step, playing, canPause, toggle } = useAutoplay(DURATIONS);
  const { stage, scenario } = STORY[step];

  const rival = rating + 100;
  const gain = ratingDelta(rating, rival, true);
  const mine = scenario === 'agree' ? '2 – 0' : '2 – 1';
  const theirs = scenario === 'agree' ? '2 – 0' : '1 – 2';
  const showTheirs = stage === 'disputed';

  return (
    <section id="partida" className="alt">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="eyebrow">Paso 2 · Resultados que nadie puede inflar</div>
          <h2>Tu rating solo cambia si tu rival confirma.</h2>
          <p className="lede">
            Después de jugar, reportas el marcador y tu rival lo confirma o lo discute. Si no coinciden, la
            partida queda en disputa y el ranking no se mueve. Mira un ejemplo.
          </p>
          </div>
          <LandingArt name="partidas-waiting.webp" />
        </div>

        <div ref={ref} className="split">
          <div className="panel">
            <div className="lab">Ejemplo de partida</div>
            <div className="duel" aria-hidden="true">
              <div className="side">
                <span className="av">TÚ</span>
                <b>Tú</b>
                <span className="tnum r">{rating}</span>
              </div>
              <div className={`vs ${showTheirs ? 'clash' : ''}`}>
                <span className="tnum score">{mine}</span>
                {showTheirs && <span className="tnum theirs">{RIVAL} dice {theirs}</span>}
              </div>
              <div className="side">
                <span className="av">DR</span>
                <b>{RIVAL}</b>
                <span className="tnum r">{rival}</span>
              </div>
            </div>
            <p className="note" style={{ marginTop: 16 }}>
              Ganarle a un rival con más rating que tú da más puntos. El cálculo de este ejemplo es ilustrativo:
              el oficial usa Glicko-2 en el servidor.
            </p>
            {canPause && <AutoplayToggle playing={playing} onToggle={toggle} />}
          </div>

          <div className="panel">
            <div className="steps" aria-hidden="true">
              {STEPS.map((label, index) => (
                <div key={label} style={{ display: 'contents' }}>
                  {index > 0 && (
                    <div className={`link-line ${stage === 'confirmed' || (index === 1 && stage !== 'report') ? 'on' : ''}`}>
                      <i />
                    </div>
                  )}
                  <div className={stepClass(index, stage)}>
                    <div className="dot">{index + 1}</div>
                    {label}
                  </div>
                </div>
              ))}
            </div>

            <div className="outcome" key={step} aria-live="off">
              {stage === 'report' && (
                <>
                  <div className="lab">Paso 1 · Tú reportas</div>
                  <p style={{ marginTop: 6 }}>
                    Terminas el partido y registras el marcador: <b className="tnum">{mine}</b> contra <b>{RIVAL}</b>
                  </p>
                </>
              )}
              {stage === 'pending' && (
                <>
                  <div className="lab">Paso 2 · Tu rival responde</div>
                  <p style={{ marginTop: 6 }}>
                    {RIVAL} recibe el marcador <b className="tnum">{mine}</b> y decide si lo confirma.
                  </p>
                  <span className="dots" aria-hidden="true"><i /><i /><i /></span>
                </>
              )}
              {stage === 'confirmed' && (
                <>
                  <div className="lab ok">Paso 3 · Confirmada</div>
                  <RatingLine from={rating} to={rating + gain} />
                  <p className="note" style={{ marginTop: 8 }}>
                    {RIVAL} confirmó el marcador, así que tu rating sube.
                  </p>
                </>
              )}
              {stage === 'disputed' && (
                <>
                  <div className="lab hold">Paso 3 · En disputa</div>
                  <RatingLine from={rating} to={rating} />
                  <p className="note" style={{ marginTop: 8 }}>
                    {RIVAL} dice que fue <b className="tnum">{theirs}</b>. No coinciden, por eso tu rating no cambia
                    hasta resolverlo.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
