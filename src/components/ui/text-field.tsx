import { useId, type InputHTMLAttributes } from 'react';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string | null;
  /** Texto de ayuda bajo el campo, cuando no hay error. */
  hint?: string;
};

export function TextField({ label, error, hint, className = '', ...rest }: TextFieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
      </label>
      <input
        {...rest}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`min-h-11 rounded-md border bg-card px-3.5 text-[15px] text-ink transition-[border-color,box-shadow,background-color] duration-200 outline-none placeholder:text-faint focus:ring-[3px] ${
          error
            ? 'border-loss focus:border-loss focus:ring-loss/15'
            : 'border-line hover:border-line-strong focus:border-brand focus:ring-brand/15'
        } ${className}`}
      />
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
