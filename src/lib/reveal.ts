import { useEffect, useState } from 'react';

/**
 * Devuelve el id de la seccion que el lector tiene delante, para marcar el
 * enlace correspondiente en la cabecera de la portada. Cadena vacia cuando
 * ninguna lo esta: en la portada, o entre dos secciones sin id.
 *
 * Se mide contra una linea imaginaria al 40 % de la altura, en vez de usar
 * IntersectionObserver: la seccion que cruza esa linea es la que se esta
 * leyendo, el calculo es el mismo en cualquier navegador y se puede
 * comprobar mirando un numero. La lectura va atada a requestAnimationFrame,
 * asi que se hace una vez por fotograma como mucho.
 *
 * La entrada de los bloques al desplazar NO vive aqui: es CSS puro
 * (`.reveal` en index.css), para que el contenido nunca dependa de
 * JavaScript para aparecer.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState('');

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const found = ids.find((id) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        return box !== undefined && box.top <= line && box.bottom > line;
      });
      setActive(found ?? '');
    };

    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [ids]);

  return active;
}
