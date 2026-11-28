import { Pause, Play } from 'lucide-react';

/** Botón para pausar o reanudar una animación automática (accesibilidad). */
export function AutoplayToggle({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="btn ghost sm autoplay-toggle" onClick={onToggle}>
      {playing ? <Pause aria-hidden className="i" /> : <Play aria-hidden className="i" />}
      {playing ? 'Pausar animación' : 'Reanudar animación'}
    </button>
  );
}
