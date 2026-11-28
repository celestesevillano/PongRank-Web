import { ChevronRight, LockKeyhole, type LucideIcon } from 'lucide-react';

type ShortcutBannerProps = {
  title: string;
  subtitle: string;
  locked: boolean;
  Icon: LucideIcon;
  /** Se mantiene por compatibilidad; ya no se dibuja ninguna ilustración. */
  artwork?: string;
  coach?: boolean;
  onClick?: () => void;
};

/* Antes cada acceso traía un render 3D de fondo y su propia paleta.
   Ahora los dos comparten la tarjeta del sistema y se distinguen
   por el icono y una barra de acento. */
export function ShortcutBanner({
  title,
  subtitle,
  locked,
  Icon,
  coach = false,
  onClick,
}: ShortcutBannerProps) {
  const tone = coach
    ? { tick: 'before:bg-accent', chip: 'bg-accent-soft text-accent-strong' }
    : { tick: 'before:bg-brand', chip: 'bg-brand-soft text-brand-strong' };

  return (
    <div
      aria-label={locked ? `${title}: ${subtitle}` : title}
      className={`relative flex min-w-0 flex-1 flex-col justify-between gap-3 overflow-hidden rounded-lg border border-line bg-card p-4 shadow-card before:absolute before:inset-y-0 before:left-0 before:w-[3px] ${tone.tick} ${
        onClick
          ? 'cursor-pointer transition hover:border-line-strong hover:shadow-lift active:translate-y-px'
          : ''
      }`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
    >
      <span className="flex items-center justify-between">
        <span className={`grid size-9 place-items-center rounded-md ${tone.chip}`}>
          <Icon aria-hidden className="size-[18px]" />
        </span>
        {!locked && <ChevronRight aria-hidden className="size-4 text-faint" />}
      </span>

      <span className="flex flex-col gap-1">
        <span className="text-[16px] font-bold text-ink">{title}</span>
        {locked ? (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-sunken px-2.5 py-1 text-[12px] font-semibold text-muted">
            <LockKeyhole aria-hidden className="size-3.5" />
            {subtitle}
          </span>
        ) : (
          <span className="text-[13px] text-muted">{subtitle}</span>
        )}
      </span>
    </div>
  );
}
