/* Pelota decorativa de continuidad. Hay una sola en toda la pagina: cada
   vuelo nuevo cancela el anterior y parte desde donde esta, asi los clics
   seguidos no acumulan animaciones. Usa la API de animaciones del
   navegador (transform y opacity), sin bucles propios ni estado de React. */

const QUIETO = '(prefers-reduced-motion: reduce)';

export const pideQuietud = () =>
  typeof window !== 'undefined' && window.matchMedia?.(QUIETO).matches === true;

let ball: HTMLElement | null = null;
let current: Animation | null = null;

const SIZE = 16;

export function attachBall(el: HTMLElement | null) {
  if (!el) cancelBall();
  ball = el;
}

export function cancelBall() {
  current?.cancel();
  current = null;
}

type Point = { x: number; y: number };

/** Posicion actual de la pelota (centro), si esta en vuelo. */
function whereIsBall(): Point | null {
  if (!ball || !current || current.playState !== 'running') return null;
  const r = ball.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Vuela de un punto a otro (coordenadas de la ventana) en un arco corto. */
export function flyBall(from: Point, to: Point, ms = 620) {
  if (!ball || pideQuietud()) return;
  const start = whereIsBall() ?? from;
  cancelBall();

  const dx = to.x - start.x;
  const dy = to.y - start.y;
  const dist = Math.hypot(dx, dy);
  const lift = Math.min(150, 36 + dist * 0.22);
  const at = (t: number, arc: number): string => {
    const x = start.x + dx * t - SIZE / 2;
    const y = start.y + dy * t - arc - SIZE / 2;
    return `translate3d(${x}px, ${y}px, 0)`;
  };

  const frames: Keyframe[] = [
    { transform: `${at(0, 0)} scale(0.6)`, opacity: 0, offset: 0 },
    { transform: `${at(0.12, lift * 0.45)} scale(1)`, opacity: 1, offset: 0.12 },
    { transform: `${at(0.5, lift)} scale(1)`, opacity: 1, offset: 0.5 },
    { transform: `${at(1, 0)} scale(1)`, opacity: 1, offset: 0.88 },
    { transform: `${at(1, 0)} scale(0.7)`, opacity: 0, offset: 1 },
  ];

  ball.style.visibility = 'visible';
  const anim = ball.animate(frames, { duration: ms + 220, easing: 'cubic-bezier(0.3, 0.1, 0.4, 1)' });
  current = anim;
  const done = () => {
    if (current === anim) {
      current = null;
      if (ball) ball.style.visibility = 'hidden';
    }
  };
  anim.onfinish = done;
  anim.oncancel = () => {
    if (current === anim) done();
  };
}

/** Punto cercano al titulo de una seccion tal como quedara tras el salto. */
export function titleSpot(sectionId: string): Point | null {
  const section = document.getElementById(sectionId);
  if (!section) return null;
  const title = section.querySelector<HTMLElement>('h2, h1') ?? section;
  const sTop = section.getBoundingClientRect().top;
  const tRect = title.getBoundingClientRect();
  const header = document.querySelector('header');
  const offset = (header?.getBoundingClientRect().height ?? 64) + 16;
  const x = Math.max(12, Math.min(window.innerWidth - 12, tRect.left - 14));
  const y = offset + (tRect.top - sTop) + Math.min(tRect.height / 2, 24);
  return { x, y: Math.max(offset, Math.min(window.innerHeight - 24, y)) };
}

export const centerOf = (el: Element): Point => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
