import { BundleProvider } from "./state/BundleContext";
import { useBundle } from "./hooks/useBundle";
import { AccordionStep } from "./components/Accordion/AccordionStep";
import { ReviewPanel } from "./components/ReviewPanel/ReviewPanel";

function BuilderShell() {
  const { steps, products, state, setOpenStep } = useBundle();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-xl font-bold text-ink-900 sm:text-2xl">
        Let&apos;s get started!
      </h1>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="rounded-xl2 border border-line bg-white">
          {steps.map((step, index) => {
            const stepProducts = products.filter(
              (p) => p.categoryId === step.categoryId
            );
            const nextStep = steps[index + 1];
            return (
              <AccordionStep
                key={step.id}
                step={step}
                products={stepProducts}
                isOpen={state.openStepId === step.id}
                isLast={index === steps.length - 1}
                nextStepTitle={nextStep?.title}
                onNext={() => nextStep && setOpenStep(nextStep.id)}
              />
            );
          })}
        </div>

        <ReviewPanel />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BundleProvider>
      <BuilderShell />
    </BundleProvider>
  );
}
