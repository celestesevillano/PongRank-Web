export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'danger' | 'ghost';

/* El azul lleva el peso. El rojo existe solo para destruir algo,
   nunca para la acción principal. Peso 600, no 800: la negrita
   en todo hace que nada destaque. */
const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'btn-shine relative overflow-hidden border-transparent bg-brand text-white shadow-[0_1px_2px_rgb(28_68_130/0.24)] hover:bg-brand-strong active:bg-brand-strong active:translate-y-px disabled:bg-sunken disabled:text-faint disabled:shadow-none',
  secondary:
    'border-line bg-card text-ink hover:border-line-strong hover:bg-sunken active:bg-line active:translate-y-px disabled:border-line disabled:bg-sunken disabled:text-faint',
  danger:
    'border-transparent bg-loss text-white hover:brightness-95 active:translate-y-px disabled:bg-sunken disabled:text-faint',
  ghost:
    'border-transparent bg-transparent text-muted hover:bg-sunken hover:text-ink active:bg-line disabled:text-faint',
  text: 'border-transparent px-2 text-accent hover:text-accent-strong hover:underline disabled:text-faint disabled:no-underline',
};

export const buttonClasses = (variant: ButtonVariant, className = '') =>
  `btn-arrow inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-5 text-[15px] font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:scale-[0.985] disabled:cursor-not-allowed disabled:active:scale-100 aria-busy:cursor-wait ${VARIANTS[variant]} ${className}`;
