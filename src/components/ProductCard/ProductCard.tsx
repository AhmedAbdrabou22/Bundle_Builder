import type { Product } from "../../types/product";
import { useBundle } from "../../hooks/useBundle";
import { formatMoney } from "../../utils/pricing";
import { QuantityStepper } from "../QuantityStepper/QuantityStepper";
import { VariantSelector } from "./VariantSelector";
import { ProductImage } from "./ProductImage";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { state, selectVariant, setQuantity, selectPlan } = useBundle();
  const selection = state.selections[product.id];
  if (!selection) return null;

  const isPlan = product.categoryId === "plan";
  const activeVariantId = selection.activeVariantId;
  const activeQuantity = selection.variants[activeVariantId] ?? 0;
  const isSelected = isPlan
    ? state.planProductId === product.id
    : activeQuantity > 0;

  const handleQuantityChange = (next: number) => {
    setQuantity(product.id, activeVariantId, next);
  };

  return (
    <div
      className={`rounded-xl border bg-white p-4 transition-shadow ${
        isSelected
          ? "border-brand-500 shadow-selected"
          : "border-line shadow-card"
      }`}
    >
      <div className="flex gap-3">
        <div className="relative shrink-0">
          {product.badge && (
            <span className="absolute -left-1 -top-2 rounded-full bg-badge px-2 py-0.5 text-[10px] font-semibold text-white">
              {product.badge}
            </span>
          )}
          <ProductImage
            categoryId={product.categoryId}
            title={product.title}
            image={product.image}
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-ink-900">{product.title}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
            {product.description}{" "}
            <a
              href={product.learnMoreUrl}
              className="whitespace-nowrap font-medium text-brand-500 hover:underline"
            >
              Learn More
            </a>
          </p>
        </div>
      </div>

      {product.variants && product.variants.length > 0 && (
        <div className="mt-3">
          <VariantSelector
            variants={product.variants}
            activeVariantId={activeVariantId}
            productTitle={product.title}
            onSelect={(variantId) => selectVariant(product.id, variantId)}
          />
        </div>
      )}

      <div className="mt-3 flex items-center justify-between">
        {isPlan ? (
          <button
            type="button"
            onClick={() => selectPlan(product.id)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              isSelected
                ? "border-brand-500 bg-brand-500 text-white"
                : "border-line text-ink-700 hover:border-brand-500"
            }`}
          >
            {isSelected ? "Selected" : "Select plan"}
          </button>
        ) : (
          <QuantityStepper
            quantity={activeQuantity}
            min={product.minQuantity ?? 0}
            onChange={handleQuantityChange}
            label={`${product.title}${
              activeVariantId !== "default" ? `, ${activeVariantId}` : ""
            }`}
            size="sm"
          />
        )}

        <div className="text-right">
          {product.compareAtPrice !== undefined && product.compareAtPrice > product.price && (
            <span className="mr-1.5 text-xs text-ink-400 line-through">
              {formatMoney(product.compareAtPrice)}
            </span>
          )}
          <span className="text-sm font-semibold text-ink-900">
            {isPlan
              ? `${formatMoney(product.pricePerMonth ?? 0)}/mo`
              : formatMoney(product.price)}
          </span>
        </div>
      </div>
    </div>
  );
}
