import { useState } from 'react';

import { PLAYERS } from '@/components/landing/landing-data';
import {
  RATING_MAX,
  RATING_MIN,
  RIVAL_RANGE,
  levelLabel,
  rivalsInRange,
  type RivalGroup,
} from '@/lib/landing-sim';
import { LandingArt } from '@/components/landing/landing-art';

const TABS: { id: RivalGroup; label: string }[] = [
  { id: 'comunidad', label: 'Comunidad' },
  { id: 'amigos', label: 'Amigos' },
  { id: 'libres', label: 'Libres' },
];

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

type Props = { rating: number; onRating: (rating: number) => void };

export function RivalFinder({ rating, onRating }: Props) {
  const [group, setGroup] = useState<RivalGroup>('comunidad');
  const [asked, setAsked] = useState<ReadonlySet<string>>(new Set());
  const rivals = rivalsInRange(PLAYERS, rating, group);

  const toggleAsk = (name: string) =>
    setAsked((current) => {
      const next = new Set(current);
      if (!next.delete(name)) next.add(name);
      return next;
    });

  return (
    <section id="rival">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="eyebrow">Paso 1 · Tu nivel</div>
          <h2>Mueve el control y mira quién juega a tu nivel.</h2>
          <p className="lede">
            Elige tu rating. Te mostramos solo a quienes están dentro de ±{RIVAL_RANGE} puntos, para que cada
            partida sea pareja.
          </p>
          </div>
          <LandingArt name="pongi-pongmigos-busqueda.webp" />
        </div>

        <div className="split">
          <div className="panel" style={{ textAlign: 'center' }}>
            <div className="lab">Tu rating inicial</div>
            <div className="big tnum" style={{ marginTop: 10 }}>{rating}</div>
            <span className="levelpill">{levelLabel(rating)}</span>
            <div style={{ marginTop: 22 }}>
              <input
                type="range"
                aria-label="Tu rating"
                min={RATING_MIN}
                max={RATING_MAX}
                value={rating}
                onChange={(event) => onRating(Number(event.target.value))}
              />
              <div className="scale">
                <span>{RATING_MIN} · Nunca jugué</span>
                <span>{RATING_MAX} · Avanzado</span>
              </div>
            </div>
            <p className="note" style={{ marginTop: 14 }}>
              En la app real empiezas con tu estimación y el sistema la corrige con tus partidas.
            </p>
          </div>

          <div>
            <div className="tabs" role="group" aria-label="Origen del rival">
              {TABS.map(({ id, label }) => (
                <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="rows" aria-live="polite">
              {rivals.length === 0 && (
                <div className="empty">
                  Nadie en este grupo está entre {Math.max(1, rating - RIVAL_RANGE)} y {rating + RIVAL_RANGE}.
                  <br />
                  Cambia de pestaña o ajusta tu nivel.
                </div>
              )}
              {rivals.map((player) => {
                const on = asked.has(player.name);
                return (
                  <div className="row" key={player.name}>
                    <div className="av">{initials(player.name)}</div>
                    <div className="t">
                      <b>{player.name}</b>
                      <span>
                        <span className="r tnum">{player.rating}</span> · {player.place} · {player.when}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`btn sm ${on ? 'joined' : 'primary'}`}
                      onClick={() => toggleAsk(player.name)}
                    >
                      {on ? 'Solicitud enviada' : 'Unirme'}
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="note" style={{ marginTop: 12 }}>Jugadores de ejemplo.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
