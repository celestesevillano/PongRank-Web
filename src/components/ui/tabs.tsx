type TabsProps<T extends string> = {
  tabs: { value: T; label: string; count?: number }[];
  active: T;
  onChange: (value: T) => void;
  /** Ocupa todo el ancho y reparte las pestañas por igual. */
  fill?: boolean;
};

export function Tabs<T extends string>({ tabs, active, onChange, fill = false }: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`inline-flex gap-1 rounded-lg border border-line bg-sunken p-1 ${
        fill ? 'w-full' : 'w-fit'
      }`}
    >
      {tabs.map((tab) => {
        const selected = tab.value === active;
        return (
          <button
            key={tab.value}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onChange(tab.value)}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[7px] px-3.5 text-[14px] font-semibold transition duration-150 ${
              fill ? 'flex-1' : ''
            } ${
              selected
                ? 'tab-in bg-card text-ink shadow-card'
                : 'text-muted hover:bg-card/60 hover:text-ink'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span
                className={`tnum rounded-full px-1.5 text-[11px] font-bold ${
                  selected ? 'bg-brand-soft text-brand-strong' : 'bg-line text-muted'
                }`}
              >
                {tab.count > 9 ? '9+' : tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
