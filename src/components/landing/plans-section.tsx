import { Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PLAN_ROWS } from '@/components/landing/landing-data';
import { PAID_PLANS } from '@/lib/plans';
import { paths } from '@/routes/paths';

const PRICE_BY_TIER = ['S/ 0', ...PAID_PLANS.map((plan) => plan.price)];

export function PlansSection() {
  return (
    <section id="planes">
      <div className="wrap">
        <div className="eyebrow">Planes</div>
        <h2>Empieza gratis. Crece cuando lo necesites.</h2>
        <p className="lede">
          Cada comunidad o club que sigues usa 1 espacio. Cada plan indica cuántos espacios incluye.
        </p>

        <div className="plans">
          {PLAN_ROWS.map((plan) => (
            <div key={plan.tier} className={`plan ${plan.recommended ? 'rec' : ''}`}>
              {plan.recommended && <span className="tag">Recomendado</span>}
              <div>
                <h3>{plan.name}</h3>
                <span className="note">{plan.tagline}</span>
              </div>
              <div className="price">
                {PRICE_BY_TIER[plan.tier]}
                {plan.tier > 0 && <small> al mes</small>}
              </div>
              <div className="spaces">
                <b className="tnum">{plan.spaces}</b>
                <span>espacios para comunidades y clubes</span>
              </div>
              <ul>
                {plan.features.map(({ label, included }) => (
                  <li key={label} className={included ? '' : 'off'}>
                    {included ? <Check aria-hidden className="i" /> : <X aria-hidden className="i" />}
                    {label}
                  </li>
                ))}
              </ul>
              <Link to={paths.register} className={`btn ${plan.recommended ? 'primary' : 'ghost'}`}>
                {plan.tier === 0 ? 'Empezar gratis' : `Elegir ${plan.name}`}
              </Link>
            </div>
          ))}
        </div>
        <p className="note" style={{ marginTop: 14 }}>Pago seguro con Mercado Pago. Cancelas cuando quieras.</p>
      </div>
    </section>
  );
}
