import { useEffect, useRef, useState } from 'react';

import { prefersReducedMotion } from '@/lib/motion';

/**
 * Reproduce una animación por pasos mientras su contenedor está en pantalla.
 * `durations[i]` es cuánto dura el paso `i` (ms); al terminar vuelve al paso 0.
 * Fuera de pantalla o en pausa no avanza. Con movimiento reducido se queda en el
 * último paso, que es el que muestra el resultado completo.
 */
export function useAutoplay(durations: readonly number[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduce = prefersReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || paused || !visible) return;
    const id = window.setTimeout(() => setStep((current) => (current + 1) % durations.length), durations[step]);
    return () => window.clearTimeout(id);
  }, [durations, paused, reduce, step, visible]);

  return {
    ref,
    step: reduce ? durations.length - 1 : step,
    playing: !reduce && !paused,
    canPause: !reduce,
    toggle: () => setPaused((current) => !current),
  };
}
