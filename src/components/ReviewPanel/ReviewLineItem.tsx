import type { Product } from "../../types/product";
import { formatMoney } from "../../utils/pricing";
import { QuantityStepper } from "../QuantityStepper/QuantityStepper";
import { ProductImage } from "../ProductCard/ProductImage";
import { useBundle } from "../../hooks/useBundle";

interface ReviewLineItemProps {
  product: Product;
  variantId: string;
  variantLabel?: string;
  quantity: number;
  isPlan?: boolean;
}

export function ReviewLineItem({
  product,
  variantId,
  variantLabel,
  quantity,
  isPlan = false,
}: ReviewLineItemProps) {
  const { setQuantity } = useBundle();
  const lineTotal = product.price * quantity;

  return (
    <div className="flex items-center gap-3 py-2.5">
      <ProductImage
        categoryId={product.categoryId}
        title={product.title}
        image={product.image}
        className="h-10 w-10"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink-900">
          {product.title}
          {variantLabel && (
            <span className="font-normal text-ink-500"> — {variantLabel}</span>
          )}
        </p>
      </div>
      {isPlan ? (
        <div className="text-right">
          {product.compareAtPricePerMonth !== undefined &&
            product.compareAtPricePerMonth > (product.pricePerMonth ?? 0) && (
              <span className="mr-1.5 text-xs text-ink-400 line-through">
                {formatMoney(product.compareAtPricePerMonth)}/mo
              </span>
            )}
          <span className="text-sm font-semibold text-ink-900">
            {formatMoney(product.pricePerMonth ?? 0)}/mo
          </span>
        </div>
      ) : (
        <>
          <QuantityStepper
            quantity={quantity}
            min={product.minQuantity ?? 0}
            onChange={(next) => setQuantity(product.id, variantId, next)}
            label={`${product.title}${variantLabel ? `, ${variantLabel}` : ""}`}
            size="sm"
          />
          <span className="w-16 shrink-0 text-right text-sm font-semibold text-ink-900">
            {formatMoney(lineTotal)}
          </span>
        </>
      )}
    </div>
  );
}
