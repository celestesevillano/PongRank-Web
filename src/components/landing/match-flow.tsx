import { useState } from 'react';

import { useCountUp } from '@/hooks/use-count-up';
import { ratingDelta } from '@/lib/landing-sim';

type Result = 'W20' | 'W21' | 'L12';
type Stage = 'draft' | 'pending' | 'confirmed' | 'disputed';

const RIVAL_OPTIONS = [
  { offset: 200, label: 'Rival más fuerte' },
  { offset: 0, label: 'Rival parejo' },
  { offset: -200, label: 'Rival más débil' },
];

const RESULT_OPTIONS: { id: Result; label: string; score: string }[] = [
  { id: 'W20', label: 'Ganaste 2–0', score: '2 – 0' },
  { id: 'W21', label: 'Ganaste 2–1', score: '2 – 1' },
  { id: 'L12', label: 'Perdiste 1–2', score: '1 – 2' },
];

const STEPS = ['Reportas', 'Rival confirma', 'Ranking'];

function stepClass(index: number, stage: Stage) {
  if (stage === 'draft') return index === 0 ? 'step on' : 'step';
  if (index === 0) return 'step done';
  if (stage === 'pending') return index === 1 ? 'step on' : 'step';
  const end = stage === 'confirmed' ? 'done' : 'warn';
  return `step ${end}`;
}

export function MatchFlow({ rating }: { rating: number }) {
  const [offset, setOffset] = useState(0);
  const [result, setResult] = useState<Result>('W20');
  const [stage, setStage] = useState<Stage>('draft');

  const opponent = rating + offset;
  const won = result !== 'L12';
  const delta = ratingDelta(rating, opponent, won);
  const shown = useCountUp(stage === 'confirmed' ? rating + delta : rating, 700);
  const score = RESULT_OPTIONS.find((option) => option.id === result)?.score ?? '';

  const reset = () => setStage('draft');
  const pick = <T,>(set: (value: T) => void, value: T) => {
    set(value);
    reset();
  };

  return (
    <section id="partida" className="alt">
      <div className="wrap">
        <div className="eyebrow">Paso 2 · Resultados que nadie puede inflar</div>
        <h2>Tu rating solo cambia si tu rival confirma.</h2>
        <p className="lede">
          Reportas el marcador, el rival lo confirma o lo discute. Si hay desacuerdo, la partida queda en
          disputa y el ranking no se mueve. Pruébalo.
        </p>

        <div className="split">
          <div className="panel">
            <div className="lab">1 · Cómo fue la partida</div>
            <div className="fieldrow" role="group" aria-label="Rival">
              {RIVAL_OPTIONS.map((option) => (
                <button
                  key={option.offset}
                  type="button"
                  aria-pressed={offset === option.offset}
                  onClick={() => pick(setOffset, option.offset)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="fieldrow" role="group" aria-label="Resultado">
              {RESULT_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={result === option.id}
                  onClick={() => pick(setResult, option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button type="button" className="btn primary" onClick={() => setStage('pending')}>
              Reportar resultado
            </button>
            <p className="note" style={{ marginTop: 12 }}>
              Ejemplo ilustrativo. El cálculo oficial usa Glicko-2 (rating, desviación y volatilidad) en el
              servidor.
            </p>
          </div>

          <div className="panel">
            <div className="steps" aria-hidden="true">
              {STEPS.map((label, index) => (
                <div key={label} style={{ display: 'contents' }}>
                  {index > 0 && (
                    <div className={`link-line ${stage === 'confirmed' || (index === 1 && stage !== 'draft') ? 'on' : ''}`}>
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

            <div aria-live="polite">
              {stage === 'draft' && (
                <div className="outcome">
                  <div className="lab">Vista previa</div>
                  <p style={{ marginTop: 6 }}>
                    Tú {won ? 'ganas' : 'pierdes'} <b className="tnum">{score}</b> contra un rival de{' '}
                    <b className="tnum">{opponent}</b>. Presiona <b>Reportar resultado</b> para enviarlo.
                  </p>
                </div>
              )}

              {stage === 'pending' && (
                <div className="outcome">
                  <div className="lab">Esperando al rival</div>
                  <p style={{ margin: '6px 0 14px' }}>
                    Diego R. recibió tu marcador <b className="tnum">{score}</b>. ¿Qué responde?
                  </p>
                  <div className="actions-row">
                    <button type="button" className="btn primary sm" onClick={() => setStage('confirmed')}>
                      El rival confirma
                    </button>
                    <button type="button" className="btn ghost sm" onClick={() => setStage('disputed')}>
                      El rival discrepa
                    </button>
                  </div>
                </div>
              )}

              {stage === 'confirmed' && (
                <div className="outcome">
                  <div className="lab">Partida confirmada</div>
                  <div className="rating-line">
                    <span className="rt tnum">{shown}</span>
                    <span className={`delta ${delta >= 0 ? 'pos' : 'neg'}`}>
                      {delta >= 0 ? '+' : ''}
                      {delta}
                    </span>
                  </div>
                  <p className="note" style={{ marginTop: 8 }}>
                    Rating después de la partida. Un rival más fuerte te da más puntos al ganar.
                  </p>
                  <button type="button" className="btn ghost sm" style={{ marginTop: 14 }} onClick={reset}>
                    Probar otra partida
                  </button>
                </div>
              )}

              {stage === 'disputed' && (
                <div className="outcome disputed">
                  <div className="lab hold">En disputa</div>
                  <p style={{ margin: '8px 0 6px' }}>
                    El rival no coincide con el marcador. Tu rating sigue en <b className="tnum">{rating}</b>{' '}
                    hasta resolverlo.
                  </p>
                  <p className="note">Así nadie puede subir con resultados falsos.</p>
                  <button type="button" className="btn ghost sm" style={{ marginTop: 14 }} onClick={reset}>
                    Probar otra partida
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
