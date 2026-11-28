import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { CoachDemo } from '@/components/landing/coach-demo';
import { FaqSection } from '@/components/landing/faq-section';
import { HeroSection } from '@/components/landing/hero-section';
import { LandingArt } from '@/components/landing/landing-art';
import { LandingHeader } from '@/components/landing/landing-header';
import { MatchFlow } from '@/components/landing/match-flow';
import { PlansSection } from '@/components/landing/plans-section';
import { RivalFinder } from '@/components/landing/rival-finder';
import { CommunitiesClubs } from '@/components/landing/communities-clubs';
import { ScoreLive } from '@/components/landing/score-live';
import { TournamentSection } from '@/components/landing/tournament-section';
import { PLAYERS } from '@/components/landing/landing-data';
import { BallLayer } from '@/components/play/ball-layer';
import { RallyGame } from '@/components/play/rally-game';
import { centerOf, flyBall } from '@/lib/ball-flight';
import { rivalsInRange } from '@/lib/landing-sim';
import { paths } from '@/routes/paths';
import './landing-theme.css';
import './welcome.css';

/**
 * Portada para quien aún no tiene sesión. Cada sección deja probar una idea
 * de PongRank con datos de ejemplo: no llama a la red ni crea nada real.
 * El estilo es el de la app (negro, rojo de marca, cian de datos) y vive
 * dentro de `.landing`, en landing-theme.css.
 */
export default function WelcomePage() {
  const [rating, setRating] = useState(1500);
  const [playing, setPlaying] = useState(false);
  const playButton = useRef<HTMLButtonElement>(null);

  const openGame = () => {
    const button = playButton.current;
    if (button) flyBall(centerOf(button), { x: window.innerWidth / 2, y: window.innerHeight / 2 }, 420);
    setPlaying(true);
  };
  const closeGame = () => {
    setPlaying(false);
    playButton.current?.focus();
  };

  return (
    <div className="landing min-h-screen">
      <BallLayer />
      <LandingHeader />

      <main>
        <HeroSection
          ref={playButton}
          rating={rating}
          rivals={rivalsInRange(PLAYERS, rating).length}
          onPlay={openGame}
        />
        <RivalFinder rating={rating} onRating={setRating} />
        <MatchFlow rating={rating} />

        <section id="marcador">
          <div className="wrap">
            <div className="eyebrow">Marcador</div>
            <h2>Así se lleva el marcador de una partida.</h2>
            <p className="lede">
              Se suma punto a punto, siempre se ve quién saca y el set se cierra a 11 con diferencia de 2.
              Es un ejemplo con jugadores ilustrativos: se juega solo y no se guarda nada.
            </p>
            <div className="score-row">
              <ScoreLive />
              <LandingArt name="landing/landing-hero.webp" className="score-art" />
            </div>
          </div>
        </section>

        <CommunitiesClubs />
        <TournamentSection />
        <CoachDemo />
        <PlansSection />
        <FaqSection />

        <section className="final">
          <div className="wrap">
            <div className="eyebrow">Juega. Compite. Mejora.</div>
            <h2 style={{ maxWidth: '18ch', marginInline: 'auto' }}>Tu próxima partida empieza aquí.</h2>
            <p className="lede" style={{ marginInline: 'auto' }}>
              Crea tu cuenta, elige tu nivel y reta a alguien hoy.
            </p>
            <div className="cta">
              <Link to={paths.register} className="btn primary">
                Empezar gratis <ArrowRight aria-hidden className="i" />
              </Link>
              <Link to={paths.login} className="btn ghost">Ya tengo cuenta</Link>
            </div>
            <LandingArt name="landing/landing-cierre.webp" className="final-art" />
          </div>
        </section>
      </main>

      {playing && <RallyGame onClose={closeGame} />}

      <footer>
        <div className="wrap">
          <img src="/brand/pongrank-wordmark.webp" alt="PongRank" width={180} height={22} />
          <span>Proyecto del curso CS 2031 · Desarrollo Basado en Plataformas · UTEC · Lima, 2026. Los datos de las demostraciones son ficticios.</span>
        </div>
      </footer>

      <div className="stickycta">
        <Link to={paths.register} className="btn primary">
          Empezar gratis <ArrowRight aria-hidden className="i" />
        </Link>
      </div>
    </div>
  );
}
