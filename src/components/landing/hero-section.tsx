import { ArrowRight, Gamepad2, Target, TrendingUp, Users } from 'lucide-react';
import { forwardRef } from 'react';
import { Link } from 'react-router-dom';

import { landingButtonClasses } from '@/components/landing/landing-button';
import { useCountUp } from '@/hooks/use-count-up';
import { paths } from '@/routes/paths';

type Props = { rating: number; rivals: number; onPlay: () => void };

export const HeroSection = forwardRef<HTMLButtonElement, Props>(function HeroSection({ rating, rivals, onPlay }, playRef) {
  const rivalsShown = useCountUp(rivals, 500);

  return (
    <section className="hero" id="inicio">
      <div className="wrap grid">
        <div>
          <div className="eyebrow">Juega. Compite. Mejora.</div>
          <h1 style={{ marginTop: 14 }}>
            Encuentra tu <em>próximo rival.</em>
          </h1>
          <p className="lede">
            Registra cada partida, que la confirme tu rival y mira tu ranking moverse solo cuando el
            resultado es cierto. Para jugadores de tenis de mesa de todos los niveles.
          </p>
          <div className="cta">
            <Link to={paths.register} className="btn primary">
              Empezar gratis <ArrowRight aria-hidden className="i" />
            </Link>
            <a href="#rival" className="btn ghost">Probar buscador de rival</a>
          </div>
          <div className="cta cta-links">
            <button ref={playRef} type="button" onClick={onPlay} aria-haspopup="dialog" className={landingButtonClasses('text', 'px-3')}>
              <Gamepad2 aria-hidden className="wiggle size-4" />
              Juega un punto
            </button>
            <a href="#marcador" className={landingButtonClasses('text', 'px-3')}>Prueba el marcador</a>
          </div>
          <div className="trio">
            <div><Users aria-hidden className="i" />Compite en tu comunidad</div>
            <div><TrendingUp aria-hidden className="i" />Mejora tu ranking</div>
            <div><Target aria-hidden className="i" />Reta a jugadores de tu nivel</div>
          </div>
        </div>

        <div className="stagebox" aria-hidden="true">
          <div className="glow" />
          <div className="ring" />
          <img src="/brand/pongrank-paddle.webp" alt="" width={480} height={480} />
          <div className="chip c2">
            <span>Tu rating</span>
            <strong className="tnum">{rating}</strong>
            <span className="up">Ejemplo: +18 esta semana</span>
          </div>
          <div className="chip c1">
            <span>Rivales a tu nivel</span>
            <strong className="tnum">{rivalsShown}</strong>
            <span>de ejemplo, cerca de ti</span>
          </div>
        </div>
      </div>
    </section>
  );
});
