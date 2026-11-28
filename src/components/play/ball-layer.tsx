import { useEffect, useRef } from 'react';

import { attachBall, cancelBall, centerOf, flyBall, titleSpot } from '@/lib/ball-flight';

/**
 * Capa de la pelota decorativa. Es un unico elemento fijo, oculto a las
 * tecnologias de asistencia, que no recibe clics y no ocupa lugar en el
 * flujo. Escucha los enlaces internos (`#seccion`) sin impedirles su
 * comportamiento: la navegacion ocurre igual y a la misma hora.
 */
export function BallLayer() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    attachBall(ref.current);

    const alPulsar = (evento: MouseEvent) => {
      if (evento.defaultPrevented || evento.button !== 0) return;
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
      const enlace = (evento.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!enlace) return;
      const id = decodeURIComponent(enlace.getAttribute('href')!.slice(1));
      const destino = id ? titleSpot(id) : null;
      if (destino) flyBall(centerOf(enlace), destino);
    };

    const alCambiarTamano = () => cancelBall();

    document.addEventListener('click', alPulsar);
    window.addEventListener('resize', alCambiarTamano);
    return () => {
      document.removeEventListener('click', alPulsar);
      window.removeEventListener('resize', alCambiarTamano);
      attachBall(null);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-30 size-4 rounded-full bg-ball shadow-[inset_-2px_-2px_0_rgb(0_0_0/0.14),0_2px_6px_rgb(32_37_43/0.25)]"
      style={{ visibility: 'hidden' }}
    />
  );
}
