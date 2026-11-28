/* Fisica del minijuego, pura y sin DOM: la mesa se mide en unidades
   logicas (ancho x alto) y el lienzo solo la escala. Es recreativo: no
   guarda nada ni habla con el backend. */

export const W = 300;
export const H = 420;
export const BALL_R = 6;
export const PADDLE_HALF = 32;
export const PADDLE_THICK = 8;
export const USER_Y = H - 34;
export const CPU_Y = 34;
export const START_SPEED = 210;
export const MAX_SPEED = 470;
export const SPEED_STEP = 14;
export const MAX_ANGLE = (58 * Math.PI) / 180;

export type Ball = { x: number; y: number; vx: number; vy: number; speed: number };
export type StepResult = {
  /** El jugador devolvio la pelota. */
  userReturn: boolean;
  /** La maquina devolvio la pelota. */
  cpuReturn: boolean;
  /** La pelota paso la paleta del jugador: fin del intercambio. */
  lost: boolean;
  /** La maquina fallo: hay que sacar de nuevo hacia el jugador. */
  cpuMissed: boolean;
};

/** Saque desde el lado de la maquina hacia el jugador. */
export function serveBall(speed = START_SPEED, side = 0.5): Ball {
  const angle = (side - 0.5) * 0.7;
  return {
    x: W / 2 + (side - 0.5) * 80,
    y: H / 2 - 20,
    vx: speed * Math.sin(angle),
    vy: speed * Math.cos(angle),
    speed,
  };
}

/** Rebote contra una paleta: el angulo depende de donde golpea. */
function bounce(ball: Ball, paddleX: number, towardUser: boolean) {
  const offset = Math.max(-1, Math.min(1, (ball.x - paddleX) / (PADDLE_HALF + BALL_R)));
  const speed = Math.min(MAX_SPEED, ball.speed + SPEED_STEP);
  const angle = offset * MAX_ANGLE;
  ball.speed = speed;
  ball.vx = speed * Math.sin(angle);
  ball.vy = (towardUser ? 1 : -1) * speed * Math.cos(angle);
}

/**
 * Avanza la pelota `dt` segundos. Divide el tiempo en subpasos y comprueba
 * el cruce del plano de cada paleta con la posicion anterior (colision
 * barrida), de modo que la pelota nunca atraviesa una paleta aunque el
 * fotograma sea largo.
 */
export function stepBall(ball: Ball, dt: number, userX: number, cpuX: number): StepResult {
  const result: StepResult = { userReturn: false, cpuReturn: false, lost: false, cpuMissed: false };
  const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = Math.min(dt, 0.25) / steps;
  const userPlane = USER_Y - PADDLE_THICK / 2 - BALL_R;
  const cpuPlane = CPU_Y + PADDLE_THICK / 2 + BALL_R;

  for (let i = 0; i < steps; i += 1) {
    const px = ball.x;
    const py = ball.y;
    ball.x += ball.vx * h;
    ball.y += ball.vy * h;

    if (ball.x < BALL_R) {
      ball.x = BALL_R;
      ball.vx = Math.abs(ball.vx);
    } else if (ball.x > W - BALL_R) {
      ball.x = W - BALL_R;
      ball.vx = -Math.abs(ball.vx);
    }

    if (ball.vy > 0 && py <= userPlane && ball.y > userPlane) {
      const t = (userPlane - py) / (ball.y - py);
      const xAt = px + (ball.x - px) * t;
      if (Math.abs(xAt - userX) <= PADDLE_HALF + BALL_R) {
        ball.x = xAt;
        ball.y = userPlane;
        bounce(ball, userX, false);
        result.userReturn = true;
      }
    } else if (ball.vy < 0 && py >= cpuPlane && ball.y < cpuPlane) {
      const t = (py - cpuPlane) / (py - ball.y);
      const xAt = px + (ball.x - px) * t;
      if (Math.abs(xAt - cpuX) <= PADDLE_HALF + BALL_R) {
        ball.x = xAt;
        ball.y = cpuPlane;
        bounce(ball, cpuX, true);
        result.cpuReturn = true;
      }
    }

    if (ball.y > H + BALL_R * 2) {
      result.lost = true;
      return result;
    }
    if (ball.y < -BALL_R * 2) {
      result.cpuMissed = true;
      return result;
    }
  }
  return result;
}

export const clampPaddle = (x: number) => Math.max(PADDLE_HALF, Math.min(W - PADDLE_HALF, x));

/** Velocidad maxima de la maquina: sube poco a poco, siempre por debajo
    de lo que haria imbatible el juego. */
export const cpuSpeed = (returns: number) => Math.min(120 + returns * 7, 235);
