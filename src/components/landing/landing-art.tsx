const SIZES = {
  'landing/landing-comunidades.webp': [1057, 814],
  'landing/landing-torneos.webp': [1044, 884],
  'landing/landing-coach.webp': [916, 863],
  'landing/landing-hero.webp': [909, 562],
  'landing/landing-cierre.webp': [1200, 499],
  'pongi-pongmigos-busqueda.webp': [224, 216],
  'partidas-waiting.webp': [224, 246],
  'pongi-pongmigos-buzon.webp': [288, 285],
} as const;

export type ArtName = keyof typeof SIZES;

/** Ilustración decorativa de la mascota de PongRank (public/illustrations). No aporta texto. */
export function LandingArt({ name, className = '' }: { name: ArtName; className?: string }) {
  const [width, height] = SIZES[name];
  return (
    <img
      src={`/illustrations/${name}`}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={`art ${className}`}
    />
  );
}
