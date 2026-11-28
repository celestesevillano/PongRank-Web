import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { PLAN_ROWS } from '@/components/landing/landing-data';
import { recommendedPlan, type SpaceCap } from '@/lib/landing-sim';
import { PAID_PLANS } from '@/lib/plans';
import { paths } from '@/routes/paths';

const PRICE_BY_TIER = ['S/ 0', ...PAID_PLANS.map((plan) => plan.price)];

const SPACE_OPTIONS: SpaceCap[] = [2, 4, 6];

export function PlansSection() {
  const [stats, setStats] = useState(false);
  const [coach, setCoach] = useState(false);
  const [club, setClub] = useState(false);
  const [spaces, setSpaces] = useState<SpaceCap>(2);
  const picked = recommendedPlan({ stats, coach, club, spaces });

  return (
    <section id="planes">
      <div className="wrap">
        <div className="eyebrow">Planes</div>
        <h2>Empieza gratis. Crece cuando lo necesites.</h2>
        <p className="lede">
          Cada comunidad o club que sigues usa 1 espacio. Marca lo que necesitas y te decimos qué plan te
          conviene.
        </p>

        <div className="checks">
          <label>
            <input type="checkbox" checked={stats} onChange={(e) => setStats(e.target.checked)} /> Estadísticas de mi juego
          </label>
          <label>
            <input type="checkbox" checked={coach} onChange={(e) => setCoach(e.target.checked)} /> Coach virtual
          </label>
          <label>
            <input type="checkbox" checked={club} onChange={(e) => setClub(e.target.checked)} /> Registrar mi club
          </label>
          <label>
            Espacios&nbsp;
            <select value={spaces} onChange={(e) => setSpaces(Number(e.target.value) as SpaceCap)}>
              {SPACE_OPTIONS.map((option) => (
                <option key={option} value={option}>hasta {option}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="plans">
          {PLAN_ROWS.map((plan) => {
            const isPick = plan.tier === picked;
            return (
              <div key={plan.tier} className={`plan ${plan.recommended ? 'rec' : ''} ${isPick ? 'pick' : ''}`}>
                {isPick ? (
                  <span className="tag pk">Tu opción</span>
                ) : (
                  plan.recommended && <span className="tag">Recomendado</span>
                )}
                <div>
                  <h3>{plan.name}</h3>
                  <span className="note">{plan.tagline}</span>
                </div>
                <div className="price">
                  {PRICE_BY_TIER[plan.tier]}
                  {plan.tier > 0 && <small> al mes</small>}
                </div>
                <ul>
                  {plan.features.map(({ label, included }) => (
                    <li key={label} className={included ? '' : 'off'}>
                      {included ? <Check aria-hidden className="i" /> : <X aria-hidden className="i" />}
                      {label}
                    </li>
                  ))}
                </ul>
                <Link to={paths.register} className={`btn ${isPick ? 'primary' : 'ghost'}`}>
                  {plan.tier === 0 ? 'Empezar gratis' : `Elegir ${plan.name}`}
                </Link>
              </div>
            );
          })}
        </div>
        <p className="note" style={{ marginTop: 14 }}>Pago seguro con Mercado Pago. Cancelas cuando quieras.</p>
      </div>
    </section>
  );
}
