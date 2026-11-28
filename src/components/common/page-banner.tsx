import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Tone = 'brand' | 'gold' | 'accent';

type PageBannerProps = {
  title: string;
  eyebrow?: string;
  Icon?: LucideIcon;
  tone?: Tone;
  children?: ReactNode;
  /** Más alto, para la cabecera principal de una sección. */
  prominent?: boolean;
};

/* Una sola cabecera para todas las secciones.
   Antes cada una traía su propia ilustración 3D y su propia paleta;
   ahora comparten la mesa azul y se distinguen por el icono. */
const TONES: Record<Tone, { band: string; chip: string }> = {
  brand: { band: 'table-felt', chip: 'text-white/75' },
  gold: {
    band: 'bg-[linear-gradient(162deg,#9c7224_0%,#7c5a1b_56%,#5d4314_100%)]',
    chip: 'text-white/75',
  },
  accent: {
    band: 'bg-[linear-gradient(162deg,#3f6fa8_0%,#31527f_56%,#263f61_100%)]',
    chip: 'text-white/75',
  },
};

export function PageBanner({
  title,
  eyebrow,
  Icon,
  tone = 'brand',
  children,
  prominent = false,
}: PageBannerProps) {
  const { band, chip } = TONES[tone];

  return (
    <section
      className={`relative isolate overflow-hidden rounded-lg px-5 text-white shadow-card sm:px-7 ${band} ${
        prominent ? 'py-7 sm:py-9' : 'py-5 sm:py-6'
      }`}
    >
      <span aria-hidden className="table-lines table-drift absolute inset-0 opacity-60" />
      {/* La misma marca roja del emblema, para que cada seccion la lleve */}
      <span aria-hidden className="absolute top-0 left-0 h-[3px] w-16 bg-rubber" />

      {Icon && (
        <Icon
          aria-hidden
          strokeWidth={1.25}
          className={`pointer-events-none absolute -right-4 -bottom-7 size-40 text-white/12 sm:-right-2 sm:size-48`}
        />
      )}

      <div className="relative flex flex-col gap-1">
        {eyebrow && (
          <p className={`text-[12px] font-bold tracking-[0.09em] uppercase ${chip}`}>{eyebrow}</p>
        )}
        <h1
          className={`font-extrabold tracking-[-0.02em] ${
            prominent ? 'text-[30px] leading-tight sm:text-[36px]' : 'text-[24px] sm:text-[27px]'
          }`}
        >
          {title}
        </h1>
        {children}
      </div>
    </section>
  );
}
