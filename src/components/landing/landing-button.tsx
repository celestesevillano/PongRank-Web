import { LoaderCircle, type LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

export type LandingButtonVariant = 'primary' | 'secondary' | 'text' | 'ghost';

/* Botones de la portada. Son propios de la landing: usan los tokens
   claros de `.landing` (src/pages/landing-theme.css) y no tocan los
   botones del resto de la app (components/ui/button-styles.ts). */
const VARIANTS: Record<LandingButtonVariant, string> = {
  primary:
    'btn-shine relative overflow-hidden border-transparent bg-brand text-white shadow-[0_1px_2px_rgb(28_68_130/0.24)] hover:bg-brand-strong active:bg-brand-strong active:translate-y-px disabled:bg-sunken disabled:text-faint disabled:shadow-none',
  secondary:
    'border-line bg-card text-ink hover:border-line-strong hover:bg-sunken active:bg-line active:translate-y-px disabled:border-line disabled:bg-sunken disabled:text-faint',
  ghost:
    'border-transparent bg-transparent text-muted hover:bg-sunken hover:text-ink active:bg-line disabled:text-faint',
  text: 'border-transparent px-2 text-accent hover:text-accent-strong hover:underline disabled:text-faint disabled:no-underline',
};

export const landingButtonClasses = (variant: LandingButtonVariant, className = '') =>
  `btn-arrow inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-5 text-[15px] font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:scale-[0.985] disabled:cursor-not-allowed disabled:active:scale-100 aria-busy:cursor-wait ${VARIANTS[variant]} ${className}`;

type LandingButtonLinkProps = LinkProps & { variant?: LandingButtonVariant; icon?: LucideIcon };

export function LandingButtonLink({
  variant = 'primary',
  icon: Icon,
  className = '',
  children,
  ...rest
}: LandingButtonLinkProps) {
  return (
    <Link {...rest} className={landingButtonClasses(variant, className)}>
      {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
      {children}
    </Link>
  );
}

type LandingButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: LandingButtonVariant;
  loading?: boolean;
  icon?: LucideIcon;
};

export function LandingButton({
  variant = 'primary',
  loading = false,
  icon: Icon,
  disabled,
  className = '',
  children,
  ...rest
}: LandingButtonProps) {
  const LeadingIcon = loading ? LoaderCircle : Icon;
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={landingButtonClasses(variant, className)}
    >
      {LeadingIcon && <LeadingIcon aria-hidden className={`size-4 shrink-0 ${loading ? 'animate-spin' : ''}`} />}
      {children}
    </button>
  );
}
