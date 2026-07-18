interface QuantityStepperProps {
  quantity: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  label: string; // for aria-labels, e.g. "Wyze Cam v4, White"
  size?: "sm" | "md";
}

export function QuantityStepper({
  quantity,
  min = 0,
  max = 20,
  onChange,
  label,
  size = "md",
}: QuantityStepperProps) {
  const canDecrement = quantity > min;
  const canIncrement = quantity < max;
  const dims = size === "sm" ? "h-7 w-7 text-sm" : "h-8 w-8 text-base";

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white">
      <button
        type="button"
        aria-label={`Decrease quantity of ${label}`}
        disabled={!canDecrement}
        onClick={() => onChange(quantity - 1)}
        className={`${dims} flex items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-panel disabled:cursor-not-allowed disabled:text-ink-400 disabled:hover:bg-transparent`}
      >
        −
      </button>
      <span
        className="min-w-[1.25rem] text-center text-sm font-medium text-ink-900 tabular-nums"
        aria-live="polite"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Increase quantity of ${label}`}
        disabled={!canIncrement}
        onClick={() => onChange(quantity + 1)}
        className={`${dims} flex items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-panel disabled:cursor-not-allowed disabled:text-ink-400 disabled:hover:bg-transparent`}
      >
        +
      </button>
    </div>
  );
}
