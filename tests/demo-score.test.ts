import assert from 'node:assert/strict';
import { test } from 'node:test';

import { demoReducer, initialDemo, serverFor, type DemoAction, type DemoState } from '../src/lib/demo-score.ts';

const run = (actions: DemoAction[], from: DemoState = initialDemo()) =>
  actions.reduce(demoReducer, from);
const pts = (a: number, b: number): DemoAction[] => [
  ...Array.from({ length: a }, () => ({ type: 'point', side: 'A' }) as const),
  ...Array.from({ length: b }, () => ({ type: 'point', side: 'B' }) as const),
];

test('el saque cambia cada dos puntos', () => {
  const sacan = [0, 1, 2, 3, 4, 5].map((n) => serverFor({ ...run(pts(n, 0)).now }));
  assert.deepEqual(sacan, ['A', 'A', 'B', 'B', 'A', 'A']);
});

test('desde 10-10 el saque cambia en cada punto', () => {
  // 10-10 alternando puntos: total 20 saca el primero
  const alternados: DemoAction[] = Array.from({ length: 20 }, (_, i) => ({ type: 'point', side: i % 2 ? 'B' : 'A' }));
  const s = run(alternados);
  assert.equal(s.now.a, 10);
  assert.equal(s.now.b, 10);
  assert.equal(serverFor(s.now), 'A');
  const s1 = run([{ type: 'point', side: 'A' }], s);
  assert.equal(serverFor(s1.now), 'B');
  const s2 = run([{ type: 'point', side: 'B' }], s1);
  assert.equal(serverFor(s2.now), 'A');
});

test('11-9 gana; 11-10 no; se necesita diferencia de 2', () => {
  assert.equal(run(pts(11, 9)).now.winner, 'A');
  const s = run([...pts(10, 10), { type: 'point', side: 'A' }]);
  assert.equal(s.now.winner, null);
  assert.equal(run([{ type: 'point', side: 'A' }], s).now.winner, 'A');
  const d = run([...pts(10, 10), { type: 'point', side: 'B' }, { type: 'point', side: 'A' }, { type: 'point', side: 'B' }, { type: 'point', side: 'B' }]);
  assert.equal(d.now.winner, 'B');
  assert.equal(d.now.sets.b, 1);
});

test('tras terminar el set no se suman puntos hasta iniciar otro', () => {
  const fin = run(pts(11, 0));
  assert.equal(run([{ type: 'point', side: 'B' }], fin), fin);
  const otro = run([{ type: 'newSet' }], fin);
  assert.deepEqual([otro.now.a, otro.now.b, otro.now.winner], [0, 0, null]);
  assert.equal(otro.now.firstServer, 'B');
  assert.deepEqual(otro.now.sets, { a: 1, b: 0 });
});

test('deshacer restaura marcador, saque, set y sets ganados', () => {
  const antes = run(pts(10, 5));
  const fin = run(pts(1, 0), antes);
  assert.equal(fin.now.winner, 'A');
  const atras = run([{ type: 'undo' }], fin);
  assert.deepEqual(atras.now, antes.now);
  assert.equal(atras.now.sets.a, 0);
  const nuevo = run([{ type: 'newSet' }, { type: 'undo' }], fin);
  assert.deepEqual(nuevo.now, fin.now);
  assert.equal(run([{ type: 'undo' }]).now.a, 0);
});

test('reiniciar vuelve al estado inicial', () => {
  assert.deepEqual(run([...pts(7, 3), { type: 'reset' }]), initialDemo());
});
