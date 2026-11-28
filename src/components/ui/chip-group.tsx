import { Check } from 'lucide-react';

type ChipGroupProps<T extends string> = {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/* Seleccionado = azul suave con borde azul, no un bloque sólido.
   Más tranquilo de ver cuando hay seis chips en fila. */
export function ChipGroup<T extends string>({ label, options, value, onChange }: ChipGroupProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold transition duration-150 ${
              selected
                ? 'border-brand-line bg-brand-soft text-brand-strong'
                : 'border-line bg-card text-muted hover:border-line-strong hover:text-ink'
            }`}
          >
            {selected && <Check aria-hidden className="size-3.5" strokeWidth={3} />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
