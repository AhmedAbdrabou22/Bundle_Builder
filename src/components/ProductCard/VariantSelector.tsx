import type { ProductVariant } from "../../types/product";

interface VariantSelectorProps {
  variants: ProductVariant[];
  activeVariantId: string;
  onSelect: (variantId: string) => void;
  productTitle: string;
}

// Per the assignment: selected-chip styling isn't required yet — this
// focuses on correct selection + quantity-per-variant behavior. A subtle
// active indicator is still included so the control is usable, without
// trying to match a specific "selected chip" design.
export function VariantSelector({
  variants,
  activeVariantId,
  onSelect,
  productTitle,
}: VariantSelectorProps) {
  return (
    <div className="flex items-center gap-2" role="radiogroup" aria-label={`Color for ${productTitle}`}>
      {variants.map((variant) => {
        const isActive = variant.id === activeVariantId;
        return (
          <button
            key={variant.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onSelect(variant.id)}
            className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs transition-colors ${
              isActive
                ? "border-ink-900 text-ink-900"
                : "border-line text-ink-500 hover:border-ink-400"
            }`}
          >
            <span
              className="h-3 w-3 rounded-full border border-black/10"
              style={{ backgroundColor: variant.swatch }}
              aria-hidden="true"
            />
            {variant.label}
          </button>
        );
      })}
    </div>
  );
}
