/* Reglas del marcador de demostracion. Modulo puro: sin React, sin red y
   sin tocar partidas reales. Reutiliza la regla de set de la aplicacion
   (11 puntos con diferencia de 2). */
import { setWinner } from '../utils/scoring.ts';

export type Side = 'A' | 'B';

export type Snap = {
  a: number;
  b: number;
  /** Quien saco al empezar este set. */
  firstServer: Side;
  /** Sets ganados en esta demostracion. */
  sets: { a: number; b: number };
  /** Ganador del set en curso, si ya termino. */
  winner: Side | null;
};

export type DemoState = { now: Snap; past: Snap[] };

export type DemoAction =
  | { type: 'point'; side: Side }
  | { type: 'undo' }
  | { type: 'newSet' }
  | { type: 'reset' };

const other = (side: Side): Side => (side === 'A' ? 'B' : 'A');

export const initialSnap = (): Snap => ({
  a: 0,
  b: 0,
  firstServer: 'A',
  sets: { a: 0, b: 0 },
  winner: null,
});

export const initialDemo = (): DemoState => ({ now: initialSnap(), past: [] });

/** Quien saca: cambia cada 2 puntos y, desde 10-10, en cada punto. */
export function serverFor(snap: Pick<Snap, 'a' | 'b' | 'firstServer'>): Side {
  const total = snap.a + snap.b;
  const flips = total >= 20 ? total - 20 : Math.floor(total / 2);
  return flips % 2 === 0 ? snap.firstServer : other(snap.firstServer);
}

export const isDeuce = (snap: Pick<Snap, 'a' | 'b'>) => snap.a >= 10 && snap.b >= 10;

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  const { now, past } = state;
  switch (action.type) {
    case 'point': {
      if (now.winner) return state;
      const next: Snap = {
        ...now,
        sets: { ...now.sets },
        a: now.a + (action.side === 'A' ? 1 : 0),
        b: now.b + (action.side === 'B' ? 1 : 0),
      };
      const w = setWinner({ scorePlayer1: next.a, scorePlayer2: next.b });
      if (w) {
        next.winner = w === 1 ? 'A' : 'B';
        if (w === 1) next.sets.a += 1;
        else next.sets.b += 1;
      }
      return { now: next, past: [...past, now] };
    }
    case 'undo': {
      if (past.length === 0) return state;
      return { now: past[past.length - 1], past: past.slice(0, -1) };
    }
    case 'newSet': {
      if (!now.winner) return state;
      const next: Snap = {
        a: 0,
        b: 0,
        firstServer: other(now.firstServer),
        sets: { ...now.sets },
        winner: null,
      };
      return { now: next, past: [...past, now] };
    }
    case 'reset':
      return initialDemo();
  }
}
