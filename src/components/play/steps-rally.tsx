import { useEffect, useRef, type ReactNode } from 'react';

import { pideQuietud } from '@/lib/ball-flight';

/**
 * Envuelve los pasos de «Cómo funciona». Cuando asoman en pantalla, una
 * pelota decorativa los une con un recorrido de ida y vuelta, como un
 * intercambio, y desaparece. Se reproduce una sola vez y no se muestra con
 * movimiento reducido. Los pasos marcan sus iconos con `data-step-icon`.
 */
export function StepsRally({ children, className }: { children: ReactNode; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const pelota = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = caja.current;
    const bola = pelota.current;
    if (!el || !bola || pideQuietud() || typeof IntersectionObserver === 'undefined') return;

    let anim: Animation | null = null;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        const base = el.getBoundingClientRect();
        const puntos = Array.from(el.querySelectorAll('[data-step-icon]')).map((icono) => {
          const r = icono.getBoundingClientRect();
          return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
        });
        if (puntos.length < 2) return;

        const frames: Keyframe[] = [];
        const total = puntos.length - 1;
        const pos = (p: { x: number; y: number }, dx = 0, dy = 0) =>
          `translate3d(${p.x - 7 + dx}px, ${p.y - 7 + dy}px, 0)`;
        frames.push({ transform: pos(puntos[0]), opacity: 0, offset: 0 });
        puntos.slice(1).forEach((p, i) => {
          const a = puntos[i];
          const t0 = (i + 0.08) / total;
          const tm = (i + 0.5) / total;
          const t1 = (i + 1) / total;
          // El arco alterna lado, como un intercambio de golpes.
          const lado = i % 2 === 0 ? -1 : 1;
          const horizontal = Math.abs(p.x - a.x) >= Math.abs(p.y - a.y);
          const arco = 26 * lado;
          frames.push({
            transform: pos(a),
            opacity: 1,
            offset: Math.max(t0, i === 0 ? 0.06 : t0),
          });
          frames.push({
            transform: pos({ x: (a.x + p.x) / 2, y: (a.y + p.y) / 2 }, horizontal ? 0 : arco, horizontal ? arco : 0),
            opacity: 1,
            offset: tm,
          });
          frames.push({ transform: pos(p), opacity: 1, offset: t1 });
        });
        // offsets estrictamente crecientes y el ultimo en 1
        const limpios: Keyframe[] = [];
        let ultimo = -1;
        for (const f of frames) {
          const o = Math.min(1, Math.max(f.offset as number, ultimo + 0.001));
          ultimo = o;
          limpios.push({ ...f, offset: o });
        }
        limpios[limpios.length - 1].offset = 1;
        limpios[limpios.length - 1].opacity = 0;

        bola.style.visibility = 'visible';
        anim = bola.animate(limpios, { duration: 2400, easing: 'ease-in-out' });
        anim.onfinish = () => {
          bola.style.visibility = 'hidden';
        };
      },
      { threshold: 0.6 },
    );
    observador.observe(el);

    return () => {
      observador.disconnect();
      anim?.cancel();
    };
  }, []);

  return (
    <div ref={caja} className={className}>
      {children}
      <span
        ref={pelota}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 size-3.5 rounded-full bg-ball shadow-[0_2px_5px_rgb(32_37_43/0.3)]"
        style={{ visibility: 'hidden' }}
      />
    </div>
  );
}
