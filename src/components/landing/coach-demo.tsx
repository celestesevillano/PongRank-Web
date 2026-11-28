import { Lock } from 'lucide-react';
import { useState } from 'react';

import { hipRotation, kneeFeedback, legGeometry, torsoLabel } from '@/lib/landing-sim';
import { LandingArt } from '@/components/landing/landing-art';

export function CoachDemo() {
  const [angle, setAngle] = useState(115);
  const { hip, knee, ankle, arcPath, label } = legGeometry(angle);
  const feedback = kneeFeedback(angle);

  return (
    <section id="coach" className="alt">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="eyebrow">Coach virtual</div>
          <h2>Mide tu postura con la cámara del celular.</h2>
          <p className="lede">
            El Coach analiza tu flexión de rodilla, la rotación de cadera y la posición del torso mientras
            juegas. Mueve el control para ver cómo responde.
          </p>
          </div>
          <LandingArt name="landing/landing-coach.webp" />
        </div>

        <div className="coachgrid">
          <div className="vis">
            <svg className="fig" viewBox="0 0 220 230" role="img" aria-label={`Pierna con la rodilla a ${angle} grados`}>
              <path d={arcPath} fill="rgba(34,211,238,.18)" stroke="#22d3ee" strokeWidth="2" />
              <line x1={hip.x} y1={hip.y} x2={knee.x} y2={knee.y} stroke="#fff" strokeWidth="8" strokeLinecap="round" />
              <line x1={knee.x} y1={knee.y} x2={ankle.x} y2={ankle.y} stroke="#ff4a52" strokeWidth="8" strokeLinecap="round" />
              <circle cx={hip.x} cy={hip.y} r="9" fill="#141416" stroke="#fff" strokeWidth="3" />
              <circle cx={knee.x} cy={knee.y} r="9" fill="#141416" stroke="#22d3ee" strokeWidth="3" />
              <circle cx={ankle.x} cy={ankle.y} r="7" fill="#141416" stroke="#ff4a52" strokeWidth="3" />
              <text x={label.x} y={label.y} fill="#22d3ee" fontFamily="Saira, sans-serif" fontWeight="800" fontSize="22">
                {angle}°
              </text>
            </svg>
            <div className={`verdict ${feedback.tone}`}>{feedback.text}</div>
          </div>

          <div>
            <div className="lab">Ángulo de rodilla</div>
            <input
              type="range"
              aria-label="Ángulo de rodilla"
              min={70}
              max={175}
              value={angle}
              style={{ marginTop: 8 }}
              onChange={(event) => setAngle(Number(event.target.value))}
            />
            <div className="scale">
              <span>70° muy flexionada</span>
              <span>175° casi recta</span>
            </div>
            <div className="kpis">
              <div>Rodilla<b className="tnum">{angle}°</b></div>
              <div>Cadera<b className="tnum">{hipRotation(angle)}°</b></div>
              <div>Torso<b>{torsoLabel(angle)}</b></div>
            </div>
            <p className="badge" style={{ marginTop: 18 }}>
              <Lock aria-hidden className="i" /> Incluido en los planes Pro y Enterprise
            </p>
            <p className="note" style={{ marginTop: 8 }}>
              Demostración con un control manual. En la app, el análisis ocurre en tu dispositivo.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
