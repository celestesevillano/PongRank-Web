import { ChevronLeft } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Lockup } from '@/components/brand/logo';

type AuthLayoutProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  backTo?: string;
  progress?: ReactNode;
}>;

/* Pantalla partida: el formulario a la izquierda y una foto a la derecha.
   En móvil la foto desaparece: ahí el formulario es lo único que importa. */
export function AuthLayout({ title, subtitle, backTo, progress, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen bg-canvas">
      <main className="flex w-full flex-col justify-center px-5 py-8 sm:px-10 lg:w-[52%] lg:px-16">
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <Link to="/" aria-label="PongRank · inicio" className="mb-8 self-start">
            <Lockup size={22} />
          </Link>

          {backTo && (
            <Link
              to={backTo}
              className="-ml-2.5 mb-3 inline-flex min-h-10 w-fit items-center gap-1 rounded-md pr-3 pl-2 text-[14px] font-semibold text-muted transition hover:bg-sunken hover:text-ink"
            >
              <ChevronLeft aria-hidden className="size-4" />
              Volver
            </Link>
          )}

          {progress && <div className="mb-6">{progress}</div>}

          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-[-0.025em]">{title}</h1>
          {subtitle && <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{subtitle}</p>}

          <div className="mt-7 flex flex-col gap-4">{children}</div>
        </div>
      </main>

      <aside
        aria-hidden
        className="relative hidden w-[48%] shrink-0 overflow-hidden lg:block"
      >
        <img
          src="/photos/jugando.webp"
          alt=""
          width={1200}
          height={1500}
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-strong/95 via-brand-strong/55 to-brand/25" />

        <figure className="absolute inset-x-0 bottom-0 p-12">
          <blockquote className="display max-w-md text-[26px] leading-[1.25] font-bold tracking-[-0.02em] text-white">
            «Jugábamos todas las semanas y ni siquiera nos poníamos de acuerdo en quién había
            ganado.»
          </blockquote>
          <figcaption className="mt-4 flex items-center gap-2 text-[13px] font-medium text-white/70">
            <span aria-hidden className="h-px w-8 bg-white/40" />
            Por eso existe PongRank
          </figcaption>
        </figure>
      </aside>
    </div>
  );
}
