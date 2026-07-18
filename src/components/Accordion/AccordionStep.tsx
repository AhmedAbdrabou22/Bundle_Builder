import type { Product, StepDefinition } from "../../types/product";
import { useBundle } from "../../hooks/useBundle";
import { distinctSelectedCount } from "../../utils/pricing";
import { ProductCard } from "../ProductCard/ProductCard";
import { StepIcon } from "./StepIcon";

interface AccordionStepProps {
  step: StepDefinition;
  products: Product[];
  isOpen: boolean;
  isLast: boolean;
  nextStepTitle?: string;
  onNext?: () => void;
}

export function AccordionStep({
  step,
  products,
  isOpen,
  isLast,
  nextStepTitle,
  onNext,
}: AccordionStepProps) {
  const { state, setOpenStep } = useBundle();
  const selectedCount = distinctSelectedCount(products, state.selections);
  const panelId = `panel-${step.id}`;
  const headerId = `header-${step.id}`;

  return (
    <section className={`${isLast ? "" : "border-b border-line"}`}>
      <h2 className="m-0">
        <button
          type="button"
          id={headerId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setOpenStep(isOpen ? "" : step.id)}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-panel text-brand-500">
              <StepIcon icon={step.icon} />
            </span>
            <span>
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-400">
                Step {step.stepNumber} of 4
              </span>
              <span className="block text-sm font-semibold text-ink-900">
                {step.title}
              </span>
            </span>
          </span>

          <span className="flex items-center gap-2 text-xs font-medium text-ink-500">
            {selectedCount > 0 && (
              <span>
                {selectedCount} selected
              </span>
            )}
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-4 w-4 shrink-0 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            >
              <path d="m5 7.5 5 5 5-5" />
            </svg>
          </span>
        </button>
      </h2>

      {isOpen && (
        <div id={panelId} role="region" aria-labelledby={headerId} className="px-5 pb-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {nextStepTitle && (
            <button
              type="button"
              onClick={onNext}
              className="mt-5 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
            >
              Next: {nextStepTitle}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
