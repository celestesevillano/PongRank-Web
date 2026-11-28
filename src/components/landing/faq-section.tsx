import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

import { LandingArt } from '@/components/landing/landing-art';
import { FAQ } from '@/components/landing/landing-data';

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();

  return (
    <section id="faq" className="alt">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="eyebrow">Antes de empezar</div>
            <h2>Preguntas frecuentes</h2>
          </div>
          <LandingArt name="pongi-pongmigos-buzon.webp" />
        </div>
        <div className="faq">
          {FAQ.map(({ q, a }, index) => {
            const isOpen = open === index;
            const panelId = `${base}-${index}`;
            return (
              <div className="q" data-open={isOpen} key={q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : index)}
                >
                  <span>{q}</span>
                  <ChevronDown aria-hidden className="i" />
                </button>
                <div className="a" id={panelId} role="region">
                  <div>{a}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
