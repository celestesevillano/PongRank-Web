import { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Número que sube o baja hasta `target` con una curva suave. Sin movimiento si el sistema lo pide. */
export function useCountUp(target: number, durationMs = 600): number {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  const reduce = prefersReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const start = from.current;
    const t0 = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / durationMs);
      const next = Math.round(start + (target - start) * (1 - (1 - k) ** 3));
      from.current = next;
      setValue(next);
      if (k < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs, reduce]);

  return reduce ? target : value;
}
