import {
  ClipboardCheck,
  MapPin,
  Search,
  Send,
  Swords,
  Trophy,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';

type Tone = 'brand' | 'accent' | 'gold' | 'win' | 'loss' | 'muted';

type MatchStateProps = {
  title: string;
  message?: string;
  /** Ruta de la ilustración antigua. Se traduce a un icono del sistema. */
  art?: string;
  /** Icono explícito, si se prefiere no depender de la ruta. */
  Icon?: LucideIcon;
  tone?: Tone;
  children?: ReactNode;
};

const TONES: Record<Tone, string> = {
  brand: 'border-brand-line bg-brand-soft text-brand-strong',
  accent: 'border-accent-line bg-accent-soft text-accent-strong',
  gold: 'border-[#E3CD9A] bg-gold-soft text-gold',
  win: 'border-[#B4E2CC] bg-win-soft text-win',
  loss: 'border-[#F3C0BF] bg-loss-soft text-loss',
  muted: 'border-line bg-sunken text-muted',
};

/* Las ilustraciones eran renders 3D que ya no encajan con el resto.
   En vez de tocar cada pantalla, se traduce aquí el nombre del archivo
   al icono y el color que le corresponden. */
const BY_ART: { match: string; Icon: LucideIcon; tone: Tone }[] = [
  { match: 'win', Icon: Trophy, tone: 'gold' },
  { match: 'loss', Icon: X, tone: 'loss' },
  { match: 'cancelled', Icon: X, tone: 'muted' },
  { match: 'sin-conexion', Icon: WifiOff, tone: 'loss' },
  { match: 'waiting', Icon: Send, tone: 'accent' },
  { match: 'send', Icon: Send, tone: 'accent' },
  { match: 'review', Icon: ClipboardCheck, tone: 'brand' },
  { match: 'confirmed', Icon: ClipboardCheck, tone: 'win' },
  { match: 'location', Icon: MapPin, tone: 'accent' },
  { match: 'search', Icon: Search, tone: 'muted' },
  { match: 'rival', Icon: Swords, tone: 'brand' },
  { match: 'tournament', Icon: Trophy, tone: 'gold' },
  { match: 'versus', Icon: Swords, tone: 'brand' },
  { match: 'idle', Icon: Swords, tone: 'muted' },
];

function fromArt(art?: string) {
  if (!art) return null;
  return BY_ART.find(({ match }) => art.includes(match)) ?? null;
}

export function MatchState({ title, message, art, Icon, tone, children }: MatchStateProps) {
  const guessed = fromArt(art);
  const FinalIcon = Icon ?? guessed?.Icon;
  const finalTone = tone ?? guessed?.tone ?? 'muted';

  return (
    <div className="flex flex-col items-center gap-3 p-6 text-center">
      {FinalIcon && (
        <span className={`grid size-14 place-items-center rounded-full border ${TONES[finalTone]}`}>
          <FinalIcon aria-hidden className="size-6" strokeWidth={2.2} />
        </span>
      )}
      <h2 className="text-[22px] leading-tight font-extrabold">{title}</h2>
      {message && <p className="max-w-80 text-[15px] leading-relaxed text-muted">{message}</p>}
      {children}
    </div>
  );
}
