import { Check, Lock, ShieldCheck, Trophy, Users } from 'lucide-react';
import { useState } from 'react';

import { BRACKET_PLAYERS, COMMUNITIES, JOIN_REQUESTS } from '@/components/landing/landing-data';
import { canDecide, champion, decide, newBracket, type Bracket, type SpaceCap } from '@/lib/landing-sim';

type Tab = 'com' | 'tor' | 'clu';
type RequestState = 'ok' | 'no' | null;

const TABS: { id: Tab; label: string }[] = [
  { id: 'com', label: 'Comunidades' },
  { id: 'tor', label: 'Torneo con llave' },
  { id: 'clu', label: 'Mi club' },
];

const CAPS: { label: string; cap: SpaceCap }[] = [
  { label: 'Free', cap: 2 },
  { label: 'Básico', cap: 4 },
  { label: 'Pro', cap: 6 },
];

const ROUND_LABELS = ['Cuartos', 'Semifinal', 'Final'];

function Communities() {
  const [cap, setCap] = useState<SpaceCap>(2);
  const [joined, setJoined] = useState<readonly string[]>(['UTEC Ping Pong']);
  const left = cap - joined.length;

  const changeCap = (next: SpaceCap) => {
    setCap(next);
    setJoined((current) => current.slice(0, next));
  };
  const toggle = (name: string) =>
    setJoined((current) =>
      current.includes(name) ? current.filter((n) => n !== name) : current.length < cap ? [...current, name] : current,
    );

  return (
    <>
      <div className="panel-head">
        <div>
          <div className="lab">Tus espacios</div>
          <div className="space-count tnum">{joined.length} de {cap}</div>
        </div>
        <div className="tabs" role="group" aria-label="Plan de ejemplo">
          {CAPS.map((option) => (
            <button key={option.label} type="button" aria-pressed={cap === option.cap} onClick={() => changeCap(option.cap)}>
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className={`meter ${left <= 0 ? 'full' : ''}`}>
        <i style={{ width: `${Math.min(100, (joined.length / cap) * 100)}%` }} />
      </div>
      <div className="rows">
        {COMMUNITIES.map(({ name, members }) => {
          const on = joined.includes(name);
          const locked = !on && left <= 0;
          return (
            <div className="row" key={name}>
              <div className="av"><Users aria-hidden className="i" /></div>
              <div className="t">
                <b>{name}</b>
                <span className="tnum">{members} miembros</span>
              </div>
              {locked ? (
                <a className="btn ghost sm" href="#planes">
                  <Lock aria-hidden className="i" /> Ver planes
                </a>
              ) : (
                <button type="button" className={`btn sm ${on ? 'joined' : 'primary'}`} onClick={() => toggle(name)}>
                  {on ? 'Salir' : 'Unirme'}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {left <= 0 ? (
        <div className="lockrow">
          <Lock aria-hidden className="i" />
          Llegaste al límite de tu plan. Con más espacios puedes unirte a más grupos.
        </div>
      ) : (
        <p className="note" style={{ marginTop: 12 }}>
          Te quedan {left} {left === 1 ? 'espacio' : 'espacios'}.
        </p>
      )}
    </>
  );
}

function Tournament() {
  const [bracket, setBracket] = useState<Bracket>(() => newBracket(BRACKET_PLAYERS));
  const winner = champion(bracket);

  return (
    <>
      <div className="lab">Copa Miraflores · eliminación directa</div>
      <p className="note" style={{ marginTop: 4 }}>Toca al ganador de cada cruce para avanzar la llave.</p>
      <div className="bracket">
        {ROUND_LABELS.map((label, round) => (
          <div className="col" key={label}>
            <div className="lab" style={{ textAlign: 'center' }}>{label}</div>
            {Array.from({ length: bracket[round].length / 2 }, (_, match) => {
              const decided = bracket[round + 1][match];
              const open = canDecide(bracket, round, match);
              return (
                <div className="match" key={match}>
                  {([0, 1] as const).map((side) => {
                    const name = bracket[round][match * 2 + side];
                    if (name === null) {
                      return (
                        <button key={side} type="button" disabled>
                          <span className="pending">Por definir</span>
                        </button>
                      );
                    }
                    const state = decided === null ? '' : decided === name ? 'win' : 'lose';
                    return (
                      <button
                        key={side}
                        type="button"
                        className={state}
                        disabled={!open}
                        onClick={() => setBracket((current) => decide(current, round, match, side))}
                      >
                        <span>{name}</span>
                        {state === 'win' && <Check aria-hidden className="i" />}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {winner && (
        <div className="champ">
          <Trophy aria-hidden className="i" /> Campeón: {winner}
        </div>
      )}
      <button type="button" className="btn ghost sm" style={{ marginTop: 14 }} onClick={() => setBracket(newBracket(BRACKET_PLAYERS))}>
        Reiniciar llave
      </button>
    </>
  );
}

function Club() {
  const [requests, setRequests] = useState<readonly RequestState[]>(JOIN_REQUESTS.map(() => null));
  const answer = (index: number, state: 'ok' | 'no') =>
    setRequests((current) => current.map((value, i) => (i === index ? state : value)));

  return (
    <>
      <div className="club-head">
        <div className="av club-av">MT</div>
        <div>
          <h3>Club Miraflores TT</h3>
          <span className="note">Av. Larco 345, Miraflores · 34 miembros</span>
        </div>
        <span className="badge" style={{ marginLeft: 'auto' }}>
          <ShieldCheck aria-hidden className="i" /> Plan Enterprise
        </span>
      </div>
      <div className="lab" style={{ marginTop: 20 }}>Solicitudes de ingreso</div>
      <div className="rows">
        {JOIN_REQUESTS.map((name, index) => {
          const state = requests[index];
          return (
            <div className="row" key={name}>
              <div className="av">{name.split(' ').map((p) => p[0]).join('').slice(0, 2)}</div>
              <div className="t">
                <b>{name}</b>
                <span>{state === 'ok' ? 'Aprobada' : state === 'no' ? 'Rechazada' : 'Pendiente'}</span>
              </div>
              {state ? (
                <span className={state === 'ok' ? 'pos' : 'neg'} style={{ fontWeight: 700, fontSize: 13 }}>
                  {state === 'ok' ? 'Miembro nuevo' : 'Sin acceso'}
                </span>
              ) : (
                <>
                  <button type="button" className="btn ghost sm" onClick={() => answer(index, 'no')}>Rechazar</button>
                  <button type="button" className="btn primary sm" onClick={() => answer(index, 'ok')}>Aprobar</button>
                </>
              )}
            </div>
          );
        })}
      </div>
      <p className="note" style={{ marginTop: 14 }}>
        También: avisos para todos los socios, ranking del club y torneos con llave. Registrar un club requiere el plan Enterprise.
      </p>
    </>
  );
}

export function SocialTabs() {
  const [tab, setTab] = useState<Tab>('com');

  return (
    <section id="social">
      <div className="wrap">
        <div className="eyebrow">Paso 3 · Juega acompañado</div>
        <h2>Comunidades, torneos y clubes en un solo lugar.</h2>
        <p className="lede">
          Únete a tu universidad o club, juega torneos con llave y, si organizas, administra tu club. Elige
          una pestaña.
        </p>
        <div className="tabs" role="tablist" style={{ marginTop: 26 }}>
          {TABS.map(({ id, label }) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="panel" style={{ marginTop: 16 }} role="tabpanel">
          <div hidden={tab !== 'com'}><Communities /></div>
          <div hidden={tab !== 'tor'}><Tournament /></div>
          <div hidden={tab !== 'clu'}><Club /></div>
        </div>
      </div>
    </section>
  );
}
