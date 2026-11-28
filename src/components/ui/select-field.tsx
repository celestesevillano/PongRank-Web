import { ChevronDown } from 'lucide-react';
import { useId } from 'react';

type SelectFieldProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  /** Pone la etiqueta encima en vez de al lado. */
  stacked?: boolean;
};

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  stacked = false,
}: SelectFieldProps<T>) {
  const id = useId();

  return (
    <div className={stacked ? 'flex flex-col gap-1.5' : 'flex items-center gap-2 text-sm'}>
      <label
        htmlFor={id}
        className={stacked ? 'text-[13px] font-semibold text-ink' : 'font-medium text-muted'}
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className="min-h-11 w-full appearance-none rounded-md border border-line bg-card pr-9 pl-3.5 text-[15px] font-medium text-ink transition-[border-color,box-shadow] duration-200 outline-none hover:border-line-strong focus:border-brand focus:ring-[3px] focus:ring-brand/15"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-faint"
        />
      </div>
    </div>
  );
}
