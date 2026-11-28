import { useCallback, useLayoutEffect, useRef, useState } from 'react';

type TabsProps<T extends string> = {
  tabs: { value: T; label: string; count?: number }[];
  active: T;
  onChange: (value: T) => void;
  /** Ocupa todo el ancho y reparte las pestañas por igual. */
  fill?: boolean;
};

export function Tabs<T extends string>({ tabs, active, onChange, fill = false }: TabsProps<T>) {
  const listaRef = useRef<HTMLDivElement>(null);
  const [riel, setRiel] = useState({ left: 0, width: 0 });

  /* El indicador se mide una vez por cambio de pestaña y una vez por
     cambio de tamaño, nunca por fotograma: lo que se anima despues es
     CSS puro sobre transform y width. */
  const medir = useCallback(() => {
    const lista = listaRef.current;
    const elegida = lista?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!lista || !elegida) return;
    setRiel({ left: elegida.offsetLeft, width: elegida.offsetWidth });
  }, []);

  useLayoutEffect(() => {
    medir();
    const lista = listaRef.current;
    if (!lista || typeof ResizeObserver === 'undefined') return;
    const observador = new ResizeObserver(medir);
    observador.observe(lista);
    return () => observador.disconnect();
  }, [medir, active, tabs]);

  return (
    <div
      ref={listaRef}
      role="tablist"
      className={`relative inline-flex gap-1 rounded-lg border border-line bg-sunken p-1 ${
        fill ? 'w-full' : 'w-fit'
      }`}
    >
      {/* El fondo de la pestaña elegida es este riel, que se desplaza en
          lugar de aparecer y desaparecer en su sitio. Mientras no se haya
          medido (ancho 0) no se dibuja nada. */}
      <span
        aria-hidden
        className="tab-rail absolute top-1 bottom-1 left-0 rounded-[7px] bg-card shadow-card"
        style={{ transform: `translateX(${riel.left - 4}px)`, width: riel.width }}
      />

      {tabs.map((tab) => {
        const selected = tab.value === active;
        return (
          <button
            key={tab.value}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onChange(tab.value)}
            className={`relative z-10 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[7px] px-3.5 text-[14px] font-semibold transition-colors duration-200 ${
              fill ? 'flex-1' : ''
            } ${selected ? 'text-ink' : 'text-muted hover:text-ink'}`}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span
                className={`tnum rounded-full px-1.5 text-[11px] font-bold transition-colors duration-200 ${
                  selected ? 'bg-brand-soft text-brand-strong' : 'bg-line text-muted'
                }`}
              >
                {tab.count > 9 ? '9+' : tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
