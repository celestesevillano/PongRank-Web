import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  canDecide,
  champion,
  decide,
  kneeFeedback,
  levelLabel,
  newBracket,
  ratingDelta,
  recommendedPlan,
  rivalsInRange,
  type Player,
} from '../src/lib/landing-sim.ts';

const player = (name: string, rating: number, group: Player['group'] = 'comunidad'): Player => ({
  name,
  rating,
  place: 'UTEC',
  when: 'Hoy',
  group,
});

test('ganar a un rival parejo da 16 puntos y perder los quita', () => {
  assert.equal(ratingDelta(1500, 1500, true), 16);
  assert.equal(ratingDelta(1500, 1500, false), -16);
});

test('ganar a alguien más fuerte da más puntos que ganar a alguien más débil', () => {
  assert.ok(ratingDelta(1500, 1700, true) > ratingDelta(1500, 1300, true));
});

test('el nivel se nombra según el rating', () => {
  assert.equal(levelLabel(900), 'Nivel principiante');
  assert.equal(levelLabel(1500), 'Nivel intermedio');
  assert.equal(levelLabel(2000), 'Nivel avanzado');
  assert.equal(levelLabel(2500), 'Nivel experto');
});

test('los rivales se filtran a ±150 y se ordenan por cercanía', () => {
  const lista = [player('A', 1650), player('B', 1480), player('C', 1900), player('D', 1560)];
  assert.deepEqual(
    rivalsInRange(lista, 1500).map((p) => p.name),
    ['B', 'D', 'A'],
  );
});

test('un grupo sin nadie en el rango devuelve vacío', () => {
  assert.deepEqual(rivalsInRange([player('A', 2200, 'amigos')], 1000, 'amigos'), []);
});

test('el plan recomendado es el más bajo que cubre lo marcado', () => {
  const base = { stats: false, coach: false, club: false, spaces: 2 } as const;
  assert.equal(recommendedPlan(base), 0);
  assert.equal(recommendedPlan({ ...base, stats: true }), 1);
  assert.equal(recommendedPlan({ ...base, spaces: 4 }), 1);
  assert.equal(recommendedPlan({ ...base, spaces: 6 }), 2);
  assert.equal(recommendedPlan({ ...base, coach: true }), 2);
  assert.equal(recommendedPlan({ ...base, coach: true, club: true }), 3);
});

test('la llave de 8 jugadores tiene 4, 2 y 1 cruces', () => {
  const llave = newBracket(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
  assert.deepEqual(llave.map((r) => r.length), [8, 4, 2, 1]);
});

test('decidir un cruce avanza al ganador y no se puede repetir', () => {
  const llave = newBracket(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
  const tras = decide(llave, 0, 0, 1);
  assert.equal(tras[1][0], 'b');
  assert.equal(canDecide(tras, 0, 0), false);
  assert.equal(decide(tras, 0, 0, 0), tras);
});

test('un cruce sin sus dos jugadores no se puede decidir', () => {
  const llave = newBracket(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
  assert.equal(canDecide(llave, 1, 0), false);
});

test('se llega a un campeón decidiendo todos los cruces', () => {
  let llave = newBracket(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
  for (let ronda = 0; ronda < 3; ronda += 1) {
    for (let cruce = 0; cruce < llave[ronda].length / 2; cruce += 1) llave = decide(llave, ronda, cruce, 0);
  }
  assert.equal(champion(llave), 'a');
});

test('el coach distingue poca, buena y mucha flexión', () => {
  assert.equal(kneeFeedback(90).tone, 'low');
  assert.equal(kneeFeedback(115).tone, 'ok');
  assert.equal(kneeFeedback(160).tone, 'high');
});
