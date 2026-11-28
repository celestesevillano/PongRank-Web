import { Check, MapPin, Users } from 'lucide-react';

import { AutoplayToggle } from '@/components/landing/autoplay-toggle';
import { CLUBS, COMMUNITIES } from '@/components/landing/landing-data';
import { useAutoplay } from '@/hooks/use-autoplay';
import { LandingArt } from '@/components/landing/landing-art';

/** Paso t: cada club recibe su solicitud en t = 2i y es miembro desde 2i + 1; cada comunidad se une en 2i + 1. */
const STEP_COUNT = COMMUNITIES.length * 2 + 1;
const DURATIONS = Array.from({ length: STEP_COUNT }, (_, index) => (index === STEP_COUNT - 1 ? 3000 : 900));

type ClubState = 'idle' | 'sent' | 'member';

const clubState = (index: number, step: number): ClubState =>
  step < index * 2 ? 'idle' : step === index * 2 ? 'sent' : 'member';

export function CommunitiesClubs() {
  const { ref, step, playing, canPause, toggle } = useAutoplay(DURATIONS);

  return (
    <section id="social">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="eyebrow">Paso 3 · Juega acompañado</div>
          <h2>Comunidades y clubes en un solo lugar.</h2>
          <p className="lede">
            Únete a la comunidad de tu universidad o de tus amigos, y pide entrar a los clubes de tu zona para
            jugar con ellos y aparecer en su ranking.
          </p>
          </div>
          <LandingArt name="landing/landing-comunidades.webp" />
        </div>

        <div ref={ref} className="duo">
          <div className="panel">
            <div className="lab">Comunidades</div>
            <p className="note" style={{ marginTop: 4 }}>Grupos por universidad, barrio o amigos.</p>
            <div className="rows">
              {COMMUNITIES.map(({ name, members }, index) => {
                const joined = step >= index * 2 + 1;
                return (
                  <div className="row" key={`${name}-${joined}`}>
                    <div className="av"><Users aria-hidden className="i" /></div>
                    <div className="t">
                      <b>{name}</b>
                      <span className="tnum">{members + (joined ? 1 : 0)} miembros</span>
                    </div>
                    {joined ? (
                      <span className="status ok"><Check aria-hidden className="i" /> Te uniste</span>
                    ) : (
                      <span className="status join">Unirme</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <div className="lab">Clubes</div>
            <p className="note" style={{ marginTop: 4 }}>Locales con dirección propia, solicitud de ingreso y ranking del club.</p>
            <div className="rows">
              {CLUBS.map(({ name, zone, members }, index) => {
                const state = clubState(index, step);
                return (
                  <div className="row" key={`${name}-${state}`}>
                    <div className="av">{name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</div>
                    <div className="t">
                      <b>{name}</b>
                      <span className="tnum">
                        <MapPin aria-hidden className="i inline-i" /> {zone} · {members + (state === 'member' ? 1 : 0)} miembros
                      </span>
                    </div>
                    {state === 'member' && <span className="status ok"><Check aria-hidden className="i" /> Aprobada</span>}
                    {state === 'sent' && <span className="status sent">Solicitud enviada</span>}
                    {state === 'idle' && <span className="status join">Pedir ingreso</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <p className="note" style={{ marginTop: 14 }}>
          Ejemplo con comunidades y clubes ficticios. Para registrar tu propio club necesitas el plan Enterprise.
        </p>
        {canPause && <AutoplayToggle playing={playing} onToggle={toggle} />}
      </div>
    </section>
  );
}
