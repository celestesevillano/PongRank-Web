import {
  ArrowRight,
  Bot,
  ChartNoAxesCombined,
  Check,
  MapPin,
  Shield,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { Lockup, Wordmark } from '@/components/brand/logo';
import { ButtonLink } from '@/components/ui/button-link';
import { PAID_PLANS, PLAN_LABEL, planBenefits } from '@/lib/plans';
import { useActiveSection } from '@/lib/reveal';
import { paths } from '@/routes/paths';
import type { MembershipPlan } from '@/types/api';
import './welcome.css';

const STEPS: { n: string; title: string; text: string }[] = [
  { n: '01', title: 'Entra a tu comunidad', text: 'Tu universidad, tu club o el parque donde juegas. El ranking que importa es el de tu mesa.' },
  { n: '02', title: 'Encuentra rival parejo', text: 'Partidas abiertas cerca de ti, ordenadas por cercanía de nivel. No por quién publicó primero.' },
  { n: '03', title: 'Juega y lleva el marcador', text: 'El marcador va en los dos teléfonos a la vez. Punto que suma uno, lo ve el otro.' },
  { n: '04', title: 'Los dos confirman', text: 'Hasta que tu rival no confirma el resultado, no toca el ranking de nadie.' },
];

const PLAN_CARDS: { plan: MembershipPlan; price: string; note: string; recommended?: boolean }[] = [
  { plan: 'FREEMIUM', price: 'Gratis', note: 'Para empezar a jugar' },
  ...PAID_PLANS.map(({ plan, price, recommended, description }) => ({
    plan: plan as MembershipPlan,
    price,
    note: description,
    recommended,
  })),
];

/* Fuera del componente: el gancho recibe la misma referencia en cada
   render y no vuelve a montar el observador. */
const SECTIONS = ['como', 'confianza', 'coach', 'planes'] as const;

export default function WelcomePage() {
  const section = useActiveSection(SECTIONS);
  const navLink = (id: string) =>
    `link-sweep relative transition ${section === id ? 'text-ink' : 'hover:text-ink'}`;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <span aria-hidden className="scroll-rail" />

      <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Lockup size={21} />
          <nav
            aria-label="Secciones"
            className="hidden items-center gap-7 text-[14px] font-medium text-muted md:flex"
          >
            <a href="#como" aria-current={section === 'como' ? 'true' : undefined} className={navLink('como')}>
              Cómo funciona
            </a>
            <a href="#confianza" aria-current={section === 'confianza' ? 'true' : undefined} className={navLink('confianza')}>
              Resultados
            </a>
            <a href="#coach" aria-current={section === 'coach' ? 'true' : undefined} className={navLink('coach')}>
              Coach
            </a>
            <a href="#planes" aria-current={section === 'planes' ? 'true' : undefined} className={navLink('planes')}>
              Planes
            </a>
          </nav>
          <div className="flex items-center gap-1">
            <Link
              to={paths.login}
              className="inline-flex min-h-11 items-center rounded-md px-3 text-[14px] font-semibold text-muted transition hover:bg-sunken hover:text-ink"
            >
              Entrar
            </Link>
            <ButtonLink to={paths.register}>Crear cuenta</ButtonLink>
          </div>
        </div>
      </header>

      <main>
        {/* ───────── Portada ───────── */}
        <section className="table-lines table-drift border-b border-line">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
            <div className="stagger flex max-w-xl flex-col items-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-[12px] font-bold tracking-[0.08em] text-accent-strong uppercase">
                <MapPin aria-hidden className="size-3.5" />
                Tenis de mesa amateur
              </span>

              <h1 className="mt-5 text-[40px] leading-[1.04] font-extrabold tracking-[-0.03em] sm:text-[54px]">
                Tu nivel real,
                <br />
                <span className="draw-line inline-block text-brand">partida a partida</span>
              </h1>

              <p className="mt-5 text-[17px] leading-relaxed text-muted">
                Juegas todas las semanas y no sabes cuánto has mejorado. PongRank registra
                cada partida, la confirman los dos jugadores y tu rating se mueve solo cuando
                el resultado es cierto.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <ButtonLink to={paths.register} className="px-6">
                  Empezar gratis
                  <ArrowRight aria-hidden className="size-4" />
                </ButtonLink>
                <ButtonLink to={paths.login} variant="secondary">
                  Ya tengo cuenta
                </ButtonLink>
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-[13px] text-faint">
                <ShieldCheck aria-hidden className="size-4 text-win" />
                Sin tarjeta. El plan gratuito no caduca.
              </p>
            </div>

            {/* La foto, con el marcador encima: lo que la app hace, no un adorno */}
            <div className="relative">
              <figure className="overflow-hidden rounded-xl border border-line bg-card shadow-lift">
                <img
                  src="/photos/hero-mesa.webp"
                  alt="Una mesa de tenis de mesa montada en una sala de techo alto"
                  width={1920}
                  height={1080}
                  className="hero-photo aspect-[16/10] w-full object-cover"
                />
              </figure>

              <div className="score-chip absolute -bottom-5 left-4 flex items-stretch gap-px overflow-hidden rounded-lg border border-line bg-card shadow-lift sm:left-6">
                <div className="px-4 py-2.5">
                  <p className="text-[11px] font-semibold text-muted">Andrea</p>
                  <p className="tnum text-[26px] leading-none font-extrabold text-ink">11</p>
                </div>
                <div aria-hidden className="table-net w-px self-stretch" />
                <div className="px-4 py-2.5">
                  <p className="text-[11px] font-semibold text-muted">Celeste</p>
                  <p className="tnum text-[26px] leading-none font-extrabold text-faint">9</p>
                </div>
                <div className="flex items-center gap-1.5 border-l border-line px-3.5">
                  <span aria-hidden className="live-dot ball-mark size-2 rounded-full bg-ball" />
                  <span className="text-[11px] font-bold tracking-wide text-muted uppercase">
                    En vivo
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Cómo funciona ───────── */}
        <section id="como" className="scroll-mt-20 border-b border-line bg-card">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="reveal max-w-2xl">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Cómo funciona
              </p>
              <h2 className="mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
                Cuatro pasos, y la partida queda registrada
              </h2>
            </div>

            <ol className="mt-10 grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(({ n, title, text }, i) => (
                <li
                  key={n}
                  className={`reveal reveal-${i + 1} relative border-t-2 border-line pt-4`}
                >
                  <span className="absolute -top-px left-0 h-0.5 w-12 bg-rubber" aria-hidden />
                  <p className="tnum text-[13px] font-bold text-brand">{n}</p>
                  <h3 className="mt-1.5 text-[17px] font-bold">{title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ───────── Doble confirmación: el argumento central ───────── */}
        <section id="confianza" className="scroll-mt-20 border-b border-line">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.85fr_1fr] lg:gap-16">
            <figure className="zoom reveal overflow-hidden rounded-xl border border-line shadow-card">
              <img
                src="/photos/detalle-paleta.webp"
                alt="Una paleta negra y una pelota blanca sobre la superficie azul de la mesa"
                width={1000}
                height={1000}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
            </figure>

            <div className="reveal reveal-2">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Resultados que nadie puede inflar
              </p>
              <h2 className="mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
                Un ranking solo vale lo que valen sus resultados
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-muted">
                Cualquiera puede decir que ganó. Por eso en PongRank un resultado no existe
                hasta que el rival lo confirma: uno reporta el marcador set por set y el otro
                lo acepta o lo disputa. Solo entonces se recalcula el rating.
              </p>

              <dl className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                {[
                  { t: 'Doble confirmación', d: 'Si el rival no confirma, la partida no cuenta para nadie.' },
                  { t: 'Disputa con motivo', d: 'Si no están de acuerdo, queda registrado y se revisa.' },
                  { t: 'Rating Glicko-2', d: 'Mide tu nivel y además cuánta certeza hay sobre él.' },
                  { t: 'Historial completo', d: 'Cada partida confirmada queda, con su cambio de rating.' },
                ].map(({ t, d }) => (
                  <div key={t} className="flex gap-2.5">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-win" strokeWidth={3} />
                    <div>
                      <dt className="text-[15px] font-bold">{t}</dt>
                      <dd className="mt-0.5 text-[14px] leading-relaxed text-muted">{d}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ───────── Comunidades ───────── */}
        <section className="border-b border-line bg-card">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16">
            <div className="reveal order-2 lg:order-1">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Comunidades y clubes
              </p>
              <h2 className="mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
                El ranking de tu mesa, no el del mundo
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-muted">
                No compites contra jugadores de otro continente. Compites contra la gente con
                la que de verdad puedes jugar el martes: tu facultad, tu club, tu parque.
                Cada comunidad lleva su propio ranking.
              </p>

              <ul className="mt-6 flex flex-col gap-3">
                {[
                  { Icon: Trophy, t: 'Ranking interno por comunidad' },
                  { Icon: Shield, t: 'Clubes con socios y torneos con cuadro' },
                  { Icon: MapPin, t: 'Partidas abiertas cerca de ti' },
                ].map(({ Icon, t }) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-md border border-brand-line bg-brand-soft">
                      <Icon aria-hidden className="size-4 text-brand-strong" />
                    </span>
                    <span className="text-[15px] font-medium">{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <figure
             
              className="zoom reveal reveal-2 order-1 overflow-hidden rounded-xl border border-line shadow-card lg:order-2"
            >
              <img
                src="/photos/comunidad.webp"
                alt="Dos personas jugando tenis de mesa en una mesa azul al aire libre"
                width={1200}
                height={900}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </figure>
          </div>
        </section>

        {/* ───────── Coach: la banda oscura que corta el ritmo ───────── */}
        <section id="coach" className="table-felt scroll-mt-20 text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
            <div className="reveal">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold tracking-[0.08em] uppercase">
                <Bot aria-hidden className="size-3.5" />
                Planes Pro y Enterprise
              </p>
              <h2 className="mt-5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
                Coach Pongi te mira jugar
              </h2>
              <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/80">
                Apoyas el teléfono, te pones delante y la cámara reconoce 33 puntos de tu
                cuerpo. Mide la flexión de tus rodillas, tu equilibrio y la velocidad de tu
                golpe, y te corrige mientras entrenas.
              </p>

              <ul className="mt-7 flex flex-col gap-3 text-[15px]">
                {[
                  { Icon: Bot, t: 'Corrección hablada, en el momento' },
                  { Icon: ChartNoAxesCombined, t: 'Cada sesión queda en tu historial' },
                  { Icon: ShieldCheck, t: 'El video no sale de tu teléfono' },
                ].map(({ Icon, t }) => (
                  <li key={t} className="flex items-center gap-3">
                    <Icon aria-hidden className="size-4 shrink-0 text-white/70" />
                    {t}
                  </li>
                ))}
              </ul>

              <p className="mt-6 text-[13px] text-white/60">Disponible en la app móvil.</p>
            </div>

            <figure
             
              className="zoom reveal reveal-2 overflow-hidden rounded-xl shadow-overlay ring-1 ring-white/15"
            >
              <img
                src="/photos/accion.webp"
                alt="Un jugador golpeando la pelota junto a la mesa"
                width={1200}
                height={900}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </figure>
          </div>
        </section>

        {/* ───────── Planes ───────── */}
        <section id="planes" className="scroll-mt-20 border-b border-line">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="reveal max-w-2xl">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Planes
              </p>
              <h2 className="mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
                Empieza gratis y sube solo si lo necesitas
              </h2>
              <p className="mt-3 text-[15px] text-muted">
                Un «espacio» es un cupo: cada comunidad o club al que te unes, o que creas,
                ocupa uno.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PLAN_CARDS.map(({ plan, price, note, recommended }, i) => (
                <article
                  key={plan}
                  className={`lift reveal reveal-${i + 1} relative flex flex-col rounded-lg border bg-card p-5 ${
                    recommended
                      ? 'border-brand shadow-lift ring-1 ring-brand/20'
                      : 'border-line shadow-card'
                  }`}
                >
                  {recommended && (
                    <span className="absolute -top-2.5 left-5 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-bold text-white">
                      Recomendado
                    </span>
                  )}

                  <h3 className="text-[18px] font-bold">{PLAN_LABEL[plan]}</h3>
                  <p className="tnum mt-1 text-[26px] leading-none font-extrabold">
                    {price}
                    {plan !== 'FREEMIUM' && (
                      <span className="text-[13px] font-semibold text-faint"> /mes</span>
                    )}
                  </p>
                  <p className="mt-1.5 text-[13px] text-muted">{note}</p>

                  <ul className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-[14px]">
                    {planBenefits(plan).map(({ title }) => (
                      <li key={title} className="flex items-start gap-2">
                        <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-win" strokeWidth={3} />
                        <span className="text-muted">{title}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── Cierre ───────── */}
        <section className="relative isolate overflow-hidden">
          <img
            src="/photos/mesa-azul.webp"
            alt=""
            width={1400}
            height={900}
            loading="lazy"
            className="absolute inset-0 -z-10 size-full object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[#0a4474]/88" />

          <div
           
            className="reveal mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 py-20 text-center text-white sm:py-24"
          >
            <h2 className="text-[32px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[42px]">
              La próxima partida que juegues puede quedar registrada
            </h2>
            <p className="max-w-xl text-[16px] text-white/80">
              Crea tu cuenta, únete a tu comunidad y reta a alguien de tu nivel esta semana.
            </p>
            <ButtonLink
              to={paths.register}
              variant="secondary"
              className="border-transparent bg-white px-7 text-brand-strong hover:bg-white/90"
            >
              Crear mi cuenta
              <ArrowRight aria-hidden className="size-4" />
            </ButtonLink>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-card">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-8 text-[13px] text-muted sm:flex-row sm:px-8">
          <Wordmark size={17} />
          <p>Proyecto del curso CS 2031 · Desarrollo Basado en Plataformas · UTEC</p>
        </div>
      </footer>
    </div>
  );
}
