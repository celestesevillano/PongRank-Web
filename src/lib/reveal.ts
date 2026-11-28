import { useEffect, useLayoutEffect, useState } from 'react';

const QUIETO = '(prefers-reduced-motion: reduce)';

const pideQuietud = () =>
  typeof window !== 'undefined' && window.matchMedia?.(QUIETO).matches === true;

/**
 * Revela los elementos marcados con `data-reveal` cuando asoman en pantalla.
 *
 * Mide la posicion en vez de usar IntersectionObserver. El observador solo
 * entrega su aviso cuando el navegador repinta, y basta con que el repintado
 * se retrase (una pestaña en segundo plano, un salto de scroll programado)
 * para que un bloque se quede oculto sin que nadie lo revele. Medir es
 * deterministico: si el elemento asoma, entra.
 *
 * El coste es bajo y decreciente: solo se miden los que faltan, la lista se
 * vacia sola y entonces se dejan de escuchar eventos. Va atada a
 * requestAnimationFrame, asi que se hace una vez por fotograma como mucho, y
 * no toca el estado de React: escribe una clase directamente.
 *
 * Lo que queda por encima de la pantalla tambien se revela, para que al
 * volver a subir no aparezcan huecos.
 *
 * Y como siempre: el estado oculto solo existe tras marcar `js-reveal` en
 * <html>, asi que si este gancho no llega a correr, la pagina se ve entera.
 */
export function useReveal() {
  useLayoutEffect(() => {
    const pendientes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (pendientes.length === 0 || pideQuietud()) return;

    const raiz = document.documentElement;
    raiz.classList.add('js-reveal');

    let fotograma = 0;

    const dejarDeEscuchar = () => {
      window.removeEventListener('scroll', programar);
      window.removeEventListener('resize', programar);
      document.removeEventListener('visibilitychange', programar);
    };

    const revisar = () => {
      fotograma = 0;
      const limite = window.innerHeight * 0.92;

      for (let i = pendientes.length - 1; i >= 0; i -= 1) {
        const caja = pendientes[i].getBoundingClientRect();
        const asoma = caja.top < limite && caja.bottom > 0;
        const yaPaso = caja.bottom <= 0;
        if (!asoma && !yaPaso) continue;
        pendientes[i].classList.add('is-in');
        pendientes.splice(i, 1);
      }

      if (pendientes.length === 0) dejarDeEscuchar();
    };

    function programar() {
      if (fotograma === 0) fotograma = requestAnimationFrame(revisar);
    }

    /* La primera pasada va en el fotograma siguiente, no en este: si se
       pusiera la clase antes del primer pintado, el navegador no tendria
       un estado de partida y la transicion no llegaria a verse. */
    programar();
    window.addEventListener('scroll', programar, { passive: true });
    window.addEventListener('resize', programar);
    /* En una pestaña oculta no corre requestAnimationFrame: al volver a
       mirarla hay que revisar, porque puede no llegar ningun scroll. */
    document.addEventListener('visibilitychange', programar);

    return () => {
      dejarDeEscuchar();
      if (fotograma !== 0) cancelAnimationFrame(fotograma);
      raiz.classList.remove('js-reveal');
    };
  }, []);
}

/**
 * Devuelve el id de la seccion que el lector tiene delante, para marcar el
 * enlace correspondiente. Cadena vacia cuando ninguna lo esta: arriba del
 * todo, o entre dos secciones sin id.
 *
 * Se mide contra una linea al 40 % de la altura en vez de usar
 * IntersectionObserver: el calculo es el mismo en cualquier navegador y se
 * puede comprobar mirando un numero. La lectura va atada a
 * requestAnimationFrame, asi que se hace una vez por fotograma como mucho.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState('');

  useEffect(() => {
    let fotograma = 0;

    const medir = () => {
      fotograma = 0;
      const linea = window.innerHeight * 0.4;
      const encontrada = ids.find((id) => {
        const caja = document.getElementById(id)?.getBoundingClientRect();
        return caja !== undefined && caja.top <= linea && caja.bottom > linea;
      });
      setActive(encontrada ?? '');
    };

    const programar = () => {
      if (fotograma === 0) fotograma = requestAnimationFrame(medir);
    };

    medir();
    window.addEventListener('scroll', programar, { passive: true });
    window.addEventListener('resize', programar);

    return () => {
      window.removeEventListener('scroll', programar);
      window.removeEventListener('resize', programar);
      if (fotograma !== 0) cancelAnimationFrame(fotograma);
    };
  }, [ids]);

  return active;
}
