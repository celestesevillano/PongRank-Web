import {
  ArrowRight,
  Bot,
  ChartNoAxesCombined,
  Check,
  CheckCheck,
  ClipboardList,
  MapPin,
  Shield,
  Send,
  ShieldCheck,
  Swords,
  TrendingUp,
  Trophy,
  Gamepad2,
  type LucideIcon,
} from 'lucide-react';
import { useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';

import { Lockup, Wordmark } from '@/components/brand/logo';
import { SectionMenu, type SectionLink } from '@/components/common/section-menu';
import { BallLayer } from '@/components/play/ball-layer';
import { RallyGame } from '@/components/play/rally-game';
import { ScoreDemo } from '@/components/play/score-demo';
import { StepsRally } from '@/components/play/steps-rally';
import { landingButtonClasses, LandingButtonLink } from '@/components/landing/landing-button';
import { centerOf, flyBall } from '@/lib/ball-flight';
import { PAID_PLANS, PLAN_LABEL, planBenefits } from '@/lib/plans';
import { useActiveSection, useReveal } from '@/lib/reveal';
import { paths } from '@/routes/paths';
import type { MembershipPlan } from '@/types/api';
import './landing-theme.css';
import './welcome.css';

const STEPS: { n: string; title: string; text: string; Icon: LucideIcon }[] = [
  { n: '01', Icon: MapPin, title: 'Entra a tu comunidad', text: 'Tu universidad, tu club o el parque donde juegas. El ranking que importa es el de tu mesa.' },
  { n: '02', Icon: Swords, title: 'Encuentra rival parejo', text: 'Partidas abiertas cerca de ti, ordenadas por cercanía de nivel. No por quién publicó primero.' },
  { n: '03', Icon: ClipboardList, title: 'Juega y lleva el marcador', text: 'El marcador va en los dos teléfonos a la vez. Punto que suma uno, lo ve el otro.' },
  { n: '04', Icon: CheckCheck, title: 'Los dos confirman', text: 'Hasta que tu rival no confirma el resultado, no toca el ranking de nadie.' },
];

/* El recorrido que ya hace la aplicacion, contado en tres pasos. Es una
   representacion ilustrativa y va rotulada como tal: no sale de datos de
   nadie ni refleja actividad en curso. */
const FLOW: { Icon: LucideIcon; title: string; note: string }[] = [
  { Icon: Send, title: 'Uno reporta', note: 'El marcador, set por set.' },
  { Icon: CheckCheck, title: 'El rival confirma', note: 'O lo disputa, con motivo.' },
  { Icon: TrendingUp, title: 'Se recalcula el rating', note: 'Solo entonces se mueve.' },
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

/* Los mismos destinos de siempre, en un solo sitio: los lee la barra de
   escritorio y los lee el menu movil. */
const SECTION_LINKS: readonly SectionLink[] = [
  { id: 'como', label: 'Cómo funciona' },
  { id: 'confianza', label: 'Resultados' },
  { id: 'coach', label: 'Coach' },
  { id: 'planes', label: 'Planes' },
];

/* Fuera del componente: el gancho recibe la misma referencia en cada
   render y no vuelve a medir de mas. */
const SECTIONS = SECTION_LINKS.map(({ id }) => id);

/** Retardo en cascada para un grupo de hermanos que entran al asomar. */
const paso = (i: number) => ({ '--d': `${i * 60}ms` }) as CSSProperties;

/** Retardo suelto, en milisegundos, para coordinar con otra animacion. */
const botar = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

export default function WelcomePage() {
  useReveal();
  const section = useActiveSection(SECTIONS);
  const [jugando, setJugando] = useState(false);
  const botonJuego = useRef<HTMLButtonElement>(null);

  const abrirJuego = () => {
    const boton = botonJuego.current;
    if (boton) flyBall(centerOf(boton), { x: window.innerWidth / 2, y: window.innerHeight / 2 }, 420);
    setJugando(true);
  };
  const cerrarJuego = () => {
    setJugando(false);
    botonJuego.current?.focus();
  };

  return (
    <div className="landing min-h-screen bg-canvas text-ink">
      <span aria-hidden className="scroll-rail" />
      <BallLayer />

      {/* La cabecera se asienta al empezar a bajar: fondo mas solido,
          sombra y menos alto. Va ligada al scroll, sin JavaScript. */}
      <header className="head-shrink sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="head-pad mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-8">
          <Lockup size={19} />

          <nav
            aria-label="Secciones"
            className="hidden items-center gap-7 text-[14px] font-medium whitespace-nowrap text-muted lg:flex"
          >
            {SECTION_LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={section === id ? 'true' : undefined}
                className={`link-sweep relative transition-colors duration-200 ${
                  section === id ? 'text-ink' : 'hover:text-ink'
                }`}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            {/* Mientras hay menu, «Entrar» vive dentro de el: en la barra
                estrecha no cabe junto al boton principal, y repetirlo en los
                dos sitios dejaria una linea divisoria vacia. El destino se
                conserva en ambos casos. */}
            <Link
              to={paths.login}
              className="hidden min-h-11 items-center rounded-md px-3 text-[14px] font-semibold whitespace-nowrap text-muted transition-colors duration-200 hover:bg-sunken hover:text-ink lg:inline-flex"
            >
              Entrar
            </Link>
            <LandingButtonLink to={paths.register} className="px-3.5 text-[14px] whitespace-nowrap sm:px-5 sm:text-[15px]">
              Crear cuenta
            </LandingButtonLink>
            <SectionMenu links={SECTION_LINKS} active={section}>
              <Link
                to={paths.login}
                className="flex min-h-11 items-center rounded-md px-3 text-[15px] font-semibold text-muted transition-colors duration-200 hover:bg-sunken hover:text-ink"
              >
                Entrar
              </Link>
            </SectionMenu>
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

              <h1 className="mt-5 text-[34px] leading-[1.06] font-extrabold tracking-[-0.03em] text-balance sm:text-[44px] lg:text-[52px]">
                Tu nivel real,
                <br />
                <span className="draw-line inline-block text-brand">partida a partida</span>
              </h1>

              <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed text-muted sm:text-[17px]">
                Juegas todas las semanas y no sabes cuánto has mejorado. PongRank registra
                cada partida, la confirman los dos jugadores y tu rating se mueve solo cuando
                el resultado es cierto.
              </p>

              <div className="mt-7 flex w-full flex-wrap items-center gap-2.5">
                <LandingButtonLink
                  to={paths.register}
                  className="min-h-12 px-7 text-[16px] shadow-[0_1px_2px_rgb(28_68_130/0.24),0_6px_16px_rgb(28_68_130/0.18)]"
                >
                  Empezar gratis
                  <ArrowRight aria-hidden className="size-4" />
                </LandingButtonLink>
                <LandingButtonLink to={paths.login} variant="secondary" className="min-h-12">
                  Ya tengo cuenta
                </LandingButtonLink>
              </div>

              <div className="mt-2.5 flex w-full flex-wrap items-center gap-x-1 gap-y-1">
                <button
                  ref={botonJuego}
                  type="button"
                  onClick={abrirJuego}
                  aria-haspopup="dialog"
                  className={landingButtonClasses('text', 'px-3')}
                >
                  <Gamepad2 aria-hidden className="wiggle size-4" />
                  Juega un punto
                </button>
                <a
                  href="#demo"
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-[15px] font-semibold text-accent hover:text-accent-strong hover:underline"
                >
                  Prueba el marcador
                </a>
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-[13px] text-faint">
                <ShieldCheck aria-hidden className="size-4 text-win" />
                Sin tarjeta. El plan gratuito no caduca.
              </p>

              {/* Trayectoria de la pelota: se dibuja una vez, la pelota
                  aterriza al final y el anillo se abre y desaparece. Va en
                  el hueco libre bajo la llamada, en flujo normal, asi que
                  no tapa nada. Solo en pantalla ancha, donde ese hueco
                  existe de verdad. */}
              <svg
                aria-hidden
                viewBox="0 0 420 104"
                className="mt-10 hidden h-[104px] w-full max-w-[420px] lg:block"
              >
                {/* la mesa */}
                <line
                  x1="2"
                  y1="96"
                  x2="418"
                  y2="96"
                  className="stroke-line-strong"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <line
                  x1="210"
                  y1="70"
                  x2="210"
                  y2="96"
                  className="stroke-line"
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                />
                {/* el vuelo */}
                <path
                  data-reveal
                  pathLength={100}
                  d="M14 90 C 92 6, 244 4, 338 52"
                  className="draw-stroke fill-none stroke-brand-line"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* el bote */}
                <circle
                  data-reveal
                  cx="338"
                  cy="52"
                  r="9"
                  style={botar(840)}
                  className="land-ring fill-none stroke-ball"
                  strokeWidth="2"
                />
                <circle
                  data-reveal
                  cx="338"
                  cy="52"
                  r="7"
                  style={botar(840)}
                  className="land fill-ball"
                />
              </svg>
            </div>

            {/* La foto, con el marcador encima: lo que la app hace, no un adorno */}
            <div className="relative">
              <figure className="overflow-hidden rounded-xl border border-line bg-card shadow-lift">
                <img
                  src="/photos/hero-mesa.webp"
                  alt="Una mesa de tenis de mesa montada en una sala de techo alto"
                  width={1920}
                  height={1080}
                  fetchPriority="high"
                  decoding="async"
                  className="hero-photo parallax aspect-[5/4] w-full object-cover object-center sm:aspect-[16/10]"
                />
              </figure>

              <figure className="score-chip float-y absolute -bottom-5 left-4 overflow-hidden rounded-lg border border-line bg-card shadow-lift sm:left-6">
                <figcaption className="border-b border-line px-4 py-1.5 text-[10px] font-bold tracking-[0.09em] text-faint uppercase">
                  Ejemplo de marcador
                </figcaption>
                <div className="flex items-stretch gap-px">
                  <div className="px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-muted">Andrea</p>
                    <p className="tnum text-[26px] leading-none font-extrabold text-ink">11</p>
                  </div>
                  <div aria-hidden className="table-net w-px self-stretch" />
                  <div className="px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-muted">Celeste</p>
                    <p className="tnum text-[26px] leading-none font-extrabold text-faint">9</p>
                  </div>
                </div>
              </figure>
            </div>
          </div>
        </section>

        {/* Cinta decorativa: palabras del producto con una pelota que bota */}
        <div aria-hidden className="ribbon overflow-hidden border-b border-line bg-brand py-3 text-white">
          <div className="ribbon-track">
            {[0, 1].map((copia) => (
              <div key={copia} className={`flex shrink-0 items-center gap-8 pr-8 ${copia ? 'ribbon-copy' : ''}`}>
                {['Rating real', 'Partidas confirmadas', 'Clubes y torneos', 'Coach con cámara', 'Tu comunidad', 'Marcador compartido'].map((t) => (
                  <span key={t} className="flex items-center gap-8 text-[13px] font-bold tracking-[0.1em] whitespace-nowrap uppercase">
                    {t}
                    <span className="ribbon-ball size-2.5 rounded-full bg-ball" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ───────── Cómo funciona ───────── */}
        <section id="como" className="scroll-mt-20 border-b border-line bg-card">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div data-reveal className="reveal max-w-2xl">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Cómo funciona
              </p>
              <h2 className="title-wipe mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
                Cuatro pasos, y la partida queda registrada
              </h2>
            </div>

            {/* Los cuatro pasos van unidos por un riel que se dibuja al
                entrar en pantalla: horizontal cuando caben en fila, y
                vertical en movil, donde se apilan. */}
            <StepsRally className="relative mt-11">
              <span
                aria-hidden
                data-reveal
                className="rail absolute top-[22px] right-6 left-6 hidden h-px origin-left bg-line lg:block"
              />
              <span
                aria-hidden
                data-reveal
                className="rail-y absolute top-6 bottom-6 left-[22px] w-px origin-top bg-line sm:hidden"
              />

              <ol className="relative grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map(({ n, title, text, Icon }, i) => (
                  <li key={n} data-reveal style={paso(i)} className="group reveal tilt flex gap-4 lg:block">
                    <span data-step-icon className="grid size-11 shrink-0 place-items-center rounded-full border border-brand-line bg-brand-soft">
                      <Icon
                        aria-hidden
                        data-reveal
                        style={paso(i + 1)}
                        className="icon-in icon-hover size-5 text-brand-strong"
                        strokeWidth={2.2}
                      />
                    </span>
                    <div className="min-w-0 lg:mt-4">
                      <span className="tnum text-[13px] font-bold text-rubber">{n}</span>
                      <h3 className="mt-0.5 text-[17px] font-bold">{title}</h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </StepsRally>
          </div>
        </section>

        {/* ───────── Demostracion del marcador ───────── */}
        <section id="demo" className="scroll-mt-20 border-b border-line">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <div data-reveal className="reveal max-w-xl">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Marcador
              </p>
              <h2 className="title-wipe mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
                Prueba cómo llevar el marcador de una partida
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-muted">
                Suma puntos a cada jugador, mira quién saca y deshaz si te equivocas. Es un
                ejemplo con jugadores ilustrativos: no necesitas cuenta y no se guarda nada.
              </p>
            </div>
            <div data-reveal style={paso(1)} className="reveal">
              <ScoreDemo />
            </div>
          </div>
        </section>

        {/* ───────── Doble confirmación: el argumento central ───────── */}
        <section id="confianza" className="scroll-mt-20 border-b border-line">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.85fr_1fr] lg:gap-16">
            <figure data-reveal className="zoom reveal overflow-hidden rounded-xl border border-line shadow-card">
              <img
                src="/photos/detalle-paleta.webp"
                alt="Una paleta negra y una pelota blanca sobre la superficie azul de la mesa"
                width={1000}
                height={1000}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
            </figure>

            <div data-reveal style={paso(1)} className="reveal">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Resultados que nadie puede inflar
              </p>
              <h2 className="title-wipe mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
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

              {/* El recorrido, dibujado. Lleva el rotulo «Ejemplo» porque
                  es una ilustracion del flujo, no una partida real. */}
              <figure
                data-reveal
                style={paso(2)}
                className="reveal mt-8 rounded-lg border border-line bg-card p-5 shadow-card"
              >
                <figcaption className="flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-[0.08em] text-faint uppercase">
                  <span className="rounded-full border border-line px-2 py-0.5">Ejemplo</span>
                  El recorrido de un resultado
                </figcaption>

                <ol className="relative mt-5 grid gap-5 sm:grid-cols-3">
                  <span
                    aria-hidden
                    data-reveal
                    className="rail absolute top-[18px] right-12 left-12 hidden h-px origin-left bg-line sm:block"
                  />
                  {FLOW.map(({ Icon, title, note }, i) => (
                    <li key={title} className="relative flex gap-3 sm:block">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full border border-brand-line bg-brand-soft">
                        <Icon
                          aria-hidden
                          data-reveal
                          style={paso(i + 1)}
                          className="icon-in size-4 text-brand-strong"
                          strokeWidth={2.2}
                        />
                      </span>
                      <div className="min-w-0 sm:mt-3">
                        <p className="text-[14px] font-bold">{title}</p>
                        <p className="mt-0.5 text-[13px] leading-snug text-muted">{note}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </figure>
            </div>
          </div>
        </section>

        {/* ───────── Comunidades ───────── */}
        <section className="border-b border-line bg-card">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16">
            <div data-reveal className="reveal order-2 lg:order-1">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Comunidades y clubes
              </p>
              <h2 className="title-wipe mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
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
              data-reveal
              style={paso(1)}
              className="zoom reveal order-1 overflow-hidden rounded-xl border border-line shadow-card lg:order-2"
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
        <section id="coach" className="table-felt relative isolate scroll-mt-20 overflow-hidden text-white">
          <span aria-hidden className="table-lines table-drift absolute inset-0 opacity-30" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_0.95fr] lg:gap-16">
            <div data-reveal className="reveal">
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

              {/* Los tres pasos van encadenados por un riel vertical que se
                  dibuja al entrar. El texto es el mismo: son funciones que
                  el producto ya tiene, no una demostracion. */}
              <ol className="relative mt-8 flex flex-col gap-5 text-[15px]">
                <span
                  aria-hidden
                  data-reveal
                  className="rail-y absolute top-5 bottom-5 left-[19px] w-px origin-top bg-white/25"
                />
                {[
                  { Icon: Bot, t: 'Corrección hablada, en el momento' },
                  { Icon: ChartNoAxesCombined, t: 'Cada sesión queda en tu historial' },
                  { Icon: ShieldCheck, t: 'El video no sale de tu teléfono' },
                ].map(({ Icon, t }, i) => (
                  <li key={t} className="group relative flex items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/15">
                      <Icon
                        aria-hidden
                        data-reveal
                        style={paso(i + 1)}
                        className="icon-in icon-hover size-4 text-white"
                        strokeWidth={2.2}
                      />
                    </span>
                    {t}
                  </li>
                ))}
              </ol>

              <p className="mt-6 text-[13px] text-white/60">Disponible en la app móvil.</p>
            </div>

            {/* Marco sobre la fotografia real. No se dibuja nada encima:
                simular una deteccion corporal seria enseñar algo que la
                captura no demuestra. */}
            <figure
              data-reveal
              style={paso(1)}
              className="reveal rounded-2xl border border-white/20 bg-white/10 p-2 shadow-overlay"
            >
              <span className="zoom block overflow-hidden rounded-xl">
                <img
                  src="/photos/accion.webp"
                  alt="Un jugador golpeando la pelota junto a la mesa"
                  width={1200}
                  height={900}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </span>
            </figure>
          </div>
        </section>

        {/* ───────── Planes ───────── */}
        <section id="planes" className="scroll-mt-20 border-b border-line">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div data-reveal className="reveal max-w-2xl">
              <p className="text-[12px] font-bold tracking-[0.1em] text-accent-strong uppercase">
                Planes
              </p>
              <h2 className="title-wipe mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[38px]">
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
                  data-reveal
                  style={paso(i)}
                  className={`lift tilt group reveal relative flex h-full flex-col rounded-lg bg-card p-5 ${
                    recommended
                      ? 'border-2 border-brand shadow-lift lg:-mt-2 lg:pb-7'
                      : 'border border-line shadow-card'
                  }`}
                >
                  <div className="flex min-h-6 items-center justify-between gap-2">
                    <h3 className="text-[18px] font-bold">{PLAN_LABEL[plan]}</h3>
                    {recommended && (
                      <span className="rounded-full border border-brand-line bg-brand-soft px-2 py-0.5 text-[10px] font-bold tracking-[0.06em] text-brand-strong uppercase">
                        Recomendado
                      </span>
                    )}
                  </div>

                  <p className="tnum mt-2 text-[27px] leading-none font-extrabold">
                    {price}
                    {plan !== 'FREEMIUM' && (
                      <span className="text-[13px] font-semibold text-faint"> /mes</span>
                    )}
                  </p>
                  {/* Altura fija en la nota para que la linea divisoria
                      caiga a la misma altura en las cuatro tarjetas */}
                  <p className="mt-2 min-h-9 text-[13px] leading-snug text-muted">{note}</p>

                  <ul className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4 text-[14px]">
                    {planBenefits(plan).map(({ title }) => (
                      <li key={title} className="flex items-start gap-2">
                        <Check
                          aria-hidden
                          className="icon-hover mt-0.5 size-3.5 shrink-0 text-win"
                          strokeWidth={3}
                        />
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
          <div aria-hidden className="absolute inset-0 -z-10 bg-[#1B4176]/88" />

          <div
            data-reveal
            className="reveal mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 py-20 text-center text-white sm:py-24"
          >
            <h2 className="text-[32px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[42px]">
              La próxima partida que juegues puede quedar registrada
            </h2>
            <p className="max-w-xl text-[16px] text-white/80">
              Crea tu cuenta, únete a tu comunidad y reta a alguien de tu nivel esta semana.
            </p>
            <LandingButtonLink
              to={paths.register}
              variant="secondary"
              className="min-h-12 border-transparent bg-white px-7 text-[16px] text-brand-strong hover:bg-white/90"
            >
              Crear mi cuenta
              <ArrowRight aria-hidden className="size-4" />
            </LandingButtonLink>

            {/* La mesa, dibujada bajo la llamada: la linea de fondo y la
                red se trazan al entrar. Decorativo y de una sola pasada. */}
            <svg aria-hidden viewBox="0 0 300 30" className="mt-2 h-8 w-full max-w-[300px]">
              <path
                data-reveal
                pathLength={100}
                d="M8 24 H292"
                className="draw-stroke fill-none stroke-white/45"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                data-reveal
                pathLength={100}
                style={paso(4)}
                d="M150 8 V24"
                className="draw-stroke fill-none stroke-white/35"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="0"
              />
              <circle
                data-reveal
                cx="104"
                cy="18"
                r="4.5"
                style={botar(760)}
                className="land fill-ball"
              />
            </svg>
          </div>
        </section>
      </main>

      {jugando && <RallyGame onClose={cerrarJuego} />}

      <footer className="border-t border-line bg-card">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-10 text-[13px] text-muted sm:flex-row sm:px-8">
          <Wordmark size={17} />
          <p>Proyecto del curso CS 2031 · Desarrollo Basado en Plataformas · UTEC</p>
        </div>
      </footer>
    </div>
  );
}
