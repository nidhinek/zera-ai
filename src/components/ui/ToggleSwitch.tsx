interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
  compact?: boolean;
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  compact = false,
}: ToggleSwitchProps) {
  if (compact) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className="inline-flex items-center gap-2 min-h-[44px] px-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand cursor-pointer whitespace-nowrap shrink-0"
      >
        <span
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
            checked ? 'bg-brand' : 'bg-hairline'
          }`}
        >
          <span
            className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
              checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
            }`}
          />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="w-full flex items-center justify-between gap-4 min-h-[52px] py-3 px-4 rounded-xl border border-hairline bg-white hover:bg-canvas transition-colors text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand cursor-pointer"
    >
      <div className="min-w-0">
        <div className="text-sm font-semibold text-ink">{label}</div>
        {description && (
          <div className="text-xs text-ink-muted mt-0.5">{description}</div>
        )}
      </div>
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 ${
          checked ? 'bg-brand' : 'bg-hairline'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? 'translate-x-[24px]' : 'translate-x-[4px]'
          }`}
        />
      </span>
    </button>
  );
}
