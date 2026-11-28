import assert from 'node:assert/strict';
import { test } from 'node:test';

import { H, MAX_SPEED, USER_Y, W, clampPaddle, serveBall, stepBall, type Ball } from '../src/lib/rally-physics.ts';

test('la pelota no atraviesa la paleta aunque el fotograma sea largo', () => {
  const ball: Ball = { x: 150, y: USER_Y - 60, vx: 0, vy: MAX_SPEED, speed: MAX_SPEED };
  const r = stepBall(ball, 0.2, 150, 150);
  assert.equal(r.userReturn, true);
  assert.equal(r.lost, false);
  assert.ok(ball.vy < 0);
});

test('si la paleta esta lejos la pelota se pierde', () => {
  const ball: Ball = { x: 40, y: USER_Y - 40, vx: 0, vy: 300, speed: 300 };
  let lost = false;
  for (let i = 0; i < 60 && !lost; i += 1) lost = stepBall(ball, 1 / 60, 260, 150).lost;
  assert.equal(lost, true);
});

test('rebota en las paredes laterales y se mantiene dentro', () => {
  const ball: Ball = { x: 10, y: 200, vx: -200, vy: 0.0001, speed: 200 };
  stepBall(ball, 0.1, 150, 150);
  assert.ok(ball.x >= 6 && ball.vx > 0);
});

test('golpear con el borde cambia el angulo y la velocidad sube sin pasar el maximo', () => {
  const ball: Ball = { x: 150 + 30, y: USER_Y - 30, vx: 0, vy: 300, speed: MAX_SPEED - 1 };
  stepBall(ball, 0.1, 150, 150);
  assert.ok(ball.vx > 0);
  assert.ok(ball.speed <= MAX_SPEED);
});

test('el saque va hacia el jugador y la paleta se limita a la mesa', () => {
  const b = serveBall();
  assert.ok(b.vy > 0);
  assert.equal(clampPaddle(-50) > 0, true);
  assert.equal(clampPaddle(1000) < W, true);
  assert.ok(H > 0);
});
