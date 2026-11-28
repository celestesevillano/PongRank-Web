import { Menu, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export type SectionLink = { id: string; label: string };

type SectionMenuProps = {
  links: readonly SectionLink[];
  /** Id de la seccion que se esta leyendo, para marcarla tambien aqui. */
  active: string;
  /** Destinos que en pantalla ancha viven sueltos en la cabecera y aqui
      no caben: entran al final del panel, tras una linea. */
  children?: ReactNode;
};

/**
 * Menu de secciones para pantallas estrechas. Lleva a los mismos sitios que
 * la barra de escritorio: no anade ni quita destinos.
 *
 * Accesibilidad: el boton declara `aria-expanded` y `aria-controls`; el panel
 * solo existe en el arbol cuando esta abierto, asi que sus enlaces no quedan
 * en el recorrido del teclado mientras esta cerrado; se cierra con Escape,
 * al elegir una seccion y al pulsar fuera; y el foco va al primer enlace al
 * abrir y vuelve al boton al cerrar.
 */
export function SectionMenu({ links, active, children }: SectionMenuProps) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const botonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /* Solo se devuelve el foco si el menu llego a abrirse, para no robarlo
     al cargar la pagina. */
  const seAbrio = useRef(false);

  useEffect(() => {
    if (open) {
      seAbrio.current = true;
      panelRef.current?.querySelector('a')?.focus();
      return;
    }
    if (seAbrio.current) botonRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const alPulsarTecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setOpen(false);
    };

    const alPulsarFuera = (evento: MouseEvent) => {
      const destino = evento.target as Node;
      if (panelRef.current?.contains(destino)) return;
      if (botonRef.current?.contains(destino)) return;
      setOpen(false);
    };

    document.addEventListener('keydown', alPulsarTecla);
    document.addEventListener('mousedown', alPulsarFuera);

    return () => {
      document.removeEventListener('keydown', alPulsarTecla);
      document.removeEventListener('mousedown', alPulsarFuera);
    };
  }, [open]);

  return (
    <div className="relative lg:hidden">
      <button
        ref={botonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => setOpen((estaba) => !estaba)}
        className="grid size-11 place-items-center rounded-md text-muted transition-colors duration-200 hover:bg-sunken hover:text-ink"
      >
        {open ? (
          <X aria-hidden className="size-5" />
        ) : (
          <Menu aria-hidden className="size-5" />
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          className="sheet-in absolute top-[calc(100%+10px)] right-0 z-30 w-56 overflow-hidden rounded-lg border border-line bg-card p-1.5 shadow-lift"
        >
          <nav aria-label="Secciones">
            <ul className="flex flex-col">
              {links.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={active === id ? 'true' : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-11 items-center rounded-md px-3 text-[15px] font-semibold transition-colors duration-200 ${
                      active === id
                        ? 'bg-brand-soft text-brand-strong'
                        : 'text-muted hover:bg-sunken hover:text-ink'
                    }`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {children && (
            <div
              className="mt-1.5 border-t border-line pt-1.5"
              onClick={() => setOpen(false)}
              role="presentation"
            >
              {children}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
