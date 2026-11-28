import { Eye, EyeOff, type LucideIcon } from 'lucide-react';
import { useId, useState, type InputHTMLAttributes } from 'react';

type AuthInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string;
  icon?: LucideIcon;
  error?: string | null;
  hint?: string;
};

export function AuthInput({ label, icon: Icon, error, hint, type = 'text', className = '', ...rest }: AuthInputProps) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div
        className={`flex min-h-12 items-center gap-3 rounded-md border bg-card px-3.5 transition focus-within:ring-[3px] ${
          error
            ? 'border-loss focus-within:border-loss focus-within:ring-loss/15'
            : 'border-line hover:border-line-strong focus-within:border-brand focus-within:ring-brand/15'
        } ${className}`}
      >
        {Icon && <Icon aria-hidden className="size-[18px] shrink-0 text-faint" />}
        <input
          {...rest}
          id={id}
          type={isPassword && revealed ? 'text' : type}
          placeholder={rest.placeholder ?? label}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="min-w-0 flex-1 bg-transparent py-3 text-[15px] text-ink outline-none placeholder:text-faint"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="-mr-2 rounded-lg p-2 text-muted transition hover:text-ink"
          >
            {revealed ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-[13px] font-medium text-loss">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-[13px] text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
