/* Marca tipográfica y emblema, dibujados en código.
   Antes eran dos WebP de 70 KB con una paleta roja en 3D: pesaban,
   no se podían recolorear y no envejecían bien. Esto escala a
   cualquier tamaño, hereda el color del sistema y no descarga nada. */

type WordmarkProps = {
  /** Altura del texto en píxeles. */
  size?: number;
  /** Sobre fondo oscuro, el texto pasa a blanco. */
  onDark?: boolean;
  className?: string;
};

export function Wordmark({ size = 22, onDark = false, className = '' }: WordmarkProps) {
  return (
    <span
      className={`display inline-flex items-baseline leading-none font-extrabold tracking-[-0.035em] select-none ${className}`}
      style={{ fontSize: size }}
    >
      <span className={onDark ? 'text-white' : 'text-ink'}>Pong</span>
      <span className={onDark ? 'text-white/70' : 'text-brand'}>Rank</span>
      <span
        aria-hidden
        className="ml-[0.14em] size-[0.19em] self-start rounded-full bg-ball"
        style={{ marginTop: '0.14em' }}
      />
    </span>
  );
}

type EmblemProps = { size?: number; className?: string };

/** Paleta vista de frente y la pelota saliendo. Geométrico, plano, sin brillos.
    La goma va en rojo porque lo es: la ITTF obliga a que una cara de la
    paleta sea roja y la otra negra. El azul se reserva para la interfaz. */
export function Emblem({ size = 40, className = '' }: EmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label="PongRank"
      className={className}
    >
      {/* mango */}
      <path
        d="M19.6 30.5 14.1 40a3.1 3.1 0 0 0 1.1 4.2l1.5.9a3.1 3.1 0 0 0 4.3-1.1l5.5-9.5"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        className="text-ink/80"
      />
      {/* goma */}
      <circle cx="22" cy="20" r="14" className="fill-rubber" />
      <circle cx="22" cy="20" r="14" className="stroke-rubber-strong" strokeWidth="1.5" />
      {/* reflejo sobrio, no un brillo de render */}
      <path
        d="M13 14.5a11 11 0 0 1 9-5"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* pelota */}
      <circle cx="39" cy="10" r="5.2" className="fill-ball" />
      <circle cx="39" cy="10" r="5.2" stroke="white" strokeOpacity="0.9" strokeWidth="1.4" />
    </svg>
  );
}

/** Emblema + texto, como se usa en las cabeceras de autenticación. */
export function Lockup({ size = 26, onDark = false }: { size?: number; onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Emblem size={size * 1.5} />
      <Wordmark size={size} onDark={onDark} />
    </span>
  );
}
