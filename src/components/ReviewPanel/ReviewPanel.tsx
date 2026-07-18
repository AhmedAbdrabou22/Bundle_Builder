import { useMemo, useState } from "react";
import type { CategoryId, Product } from "../../types/product";
import { useBundle } from "../../hooks/useBundle";
import { buildLineItems, computeTotals, formatMoney } from "../../utils/pricing";
import { ReviewLineItem } from "./ReviewLineItem";

const CATEGORY_LABELS: Record<CategoryId, string> = {
  cameras: "Cameras",
  sensors: "Sensors",
  accessories: "Accessories",
  plan: "Plan",
};

const CATEGORY_ORDER: CategoryId[] = ["cameras", "sensors", "accessories", "plan"];

export function ReviewPanel() {
  const { state, products, saveForLater } = useBundle();
  const [justSaved, setJustSaved] = useState(false);

  const hardwareProducts = useMemo(
    () => products.filter((p) => p.categoryId !== "plan"),
    [products]
  );
  const planProduct = products.find((p) => p.id === state.planProductId);

  const totals = computeTotals(hardwareProducts, planProduct, state.selections);

  const byCategory = useMemo(() => {
    const map: Record<CategoryId, Product[]> = {
      cameras: [],
      sensors: [],
      accessories: [],
      plan: [],
    };
    for (const p of products) map[p.categoryId].push(p);
    return map;
  }, [products]);

  const handleSave = () => {
    saveForLater();
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2000);
  };

  return (
    <aside className="rounded-xl2 bg-panel p-5">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
        Review
      </p>
      <h2 className="mt-1 text-lg font-bold text-ink-900">Your security system</h2>
      <p className="mt-1 text-xs leading-relaxed text-ink-500">
        Review your personalized protection system designed to keep what
        matters most safe.
      </p>

      {CATEGORY_ORDER.map((categoryId) => {
        const categoryProducts = byCategory[categoryId];
        const lines = buildLineItems(categoryProducts, state.selections);
        if (lines.length === 0) return null;

        return (
          <div key={categoryId} className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">
              {CATEGORY_LABELS[categoryId]}
            </p>
            <div className="divide-y divide-line/70">
              {lines.map((line) => {
                const product = categoryProducts.find(
                  (p) => p.id === line.productId
                )!;
                const variantLabel = product.variants?.find(
                  (v) => v.id === line.variantId
                )?.label;
                return (
                  <ReviewLineItem
                    key={`${line.productId}-${line.variantId}`}
                    product={product}
                    variantId={line.variantId}
                    variantLabel={variantLabel}
                    quantity={line.quantity}
                    isPlan={categoryId === "plan"}
                  />
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="mt-4 border-t border-line/70 pt-3">
        <div className="flex items-center justify-between text-sm text-ink-700">
          <span>Fast Shipping</span>
          <span className="font-semibold">
            <span className="mr-1 text-ink-400 line-through">$5.99</span>
            FREE
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-lg bg-white p-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[10px] font-bold leading-tight text-brand-600"
          aria-hidden="true"
        >
          100%
        </span>
        <p className="text-xs leading-snug text-ink-700">
          30-day hassle-free returns. If you're not totally in love with the
          product, we'll refund you 100%.
        </p>
      </div>

      {totals.monthly > 0 && (
        <p className="mt-3 text-xs text-ink-500">
          as low as{" "}
          <span className="font-semibold text-ink-700">
            {formatMoney(totals.financingPerMonth)}/mo
          </span>
        </p>
      )}

      <div className="mt-2 flex items-baseline gap-2">
        {totals.compareAtSubtotal > totals.subtotal && (
          <span className="text-sm text-ink-400 line-through">
            {formatMoney(totals.compareAtSubtotal)}
          </span>
        )}
        <span className="text-2xl font-bold text-ink-900">
          {formatMoney(totals.subtotal)}
        </span>
      </div>

      {totals.savings > 0 && (
        <p className="mt-1 text-xs font-medium text-brand-600">
          Congrats! You're saving {formatMoney(totals.savings)} on your
          security bundle!
        </p>
      )}

      <button
        type="button"
        onClick={() => window.alert("This is a prototype — checkout isn't wired up yet.")}
        className="mt-4 w-full rounded-lg bg-brand-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
      >
        Checkout
      </button>

      <button
        type="button"
        onClick={handleSave}
        className="mt-2 w-full text-center text-xs font-medium text-ink-500 underline decoration-ink-400 underline-offset-2 hover:text-ink-700"
      >
        {justSaved ? "Saved ✓" : "Save my system for later"}
      </button>
    </aside>
  );
}
