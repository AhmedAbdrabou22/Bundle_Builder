import type { Product, Selections } from "../types/product";

export function formatMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/** Total units selected for a product across all of its variants. */
export function productTotalQuantity(
  product: Product,
  selections: Selections
): number {
  const sel = selections[product.id];
  if (!sel) return 0;
  return Object.values(sel.variants).reduce((sum, q) => sum + q, 0);
}

/** Number of *distinct* products in a category with at least one unit selected. */
export function distinctSelectedCount(
  products: Product[],
  selections: Selections
): number {
  return products.filter((p) => productTotalQuantity(p, selections) > 0)
    .length;
}

export interface BundleLine {
  productId: string;
  variantId: string;
  quantity: number;
  unitPrice: number;
  unitCompareAtPrice?: number;
}

/** Flatten selections into one line per (product, variant) with qty > 0. */
export function buildLineItems(
  products: Product[],
  selections: Selections
): BundleLine[] {
  const lines: BundleLine[] = [];
  for (const product of products) {
    const sel = selections[product.id];
    if (!sel) continue;
    for (const [variantId, quantity] of Object.entries(sel.variants)) {
      if (quantity > 0) {
        lines.push({
          productId: product.id,
          variantId,
          quantity,
          unitPrice: product.price,
          unitCompareAtPrice: product.compareAtPrice,
        });
      }
    }
  }
  return lines;
}

export interface BundleTotals {
  subtotal: number; // sum of active (discounted) prices
  compareAtSubtotal: number; // sum of original prices
  savings: number;
  monthly: number;
  compareAtMonthly: number;
  financingPerMonth: number;
}

/** One-time-purchase products only (plan is billed separately, monthly). */
export function computeTotals(
  hardwareProducts: Product[],
  planProduct: Product | undefined,
  selections: Selections
): BundleTotals {
  let subtotal = 0;
  let compareAtSubtotal = 0;

  for (const product of hardwareProducts) {
    const qty = productTotalQuantity(product, selections);
    if (qty <= 0) continue;
    subtotal += product.price * qty;
    compareAtSubtotal += (product.compareAtPrice ?? product.price) * qty;
  }

  const monthly = planProduct?.pricePerMonth ?? 0;
  const compareAtMonthly =
    planProduct?.compareAtPricePerMonth ?? monthly;

  return {
    subtotal,
    compareAtSubtotal,
    savings: compareAtSubtotal - subtotal,
    monthly,
    compareAtMonthly,
    // A simple illustrative 12-month financing split of the hardware total.
    financingPerMonth: subtotal > 0 ? subtotal / 12 : 0,
  };
}
