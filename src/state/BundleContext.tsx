import {
  createContext,
  useCallback,
  useReducer,
  type ReactNode,
} from "react";
import productData from "../data/products.json";
import type {
  BundleState,
  Product,
  Selections,
  StepDefinition,
} from "../types/product";

const STORAGE_KEY = "bundle-builder:saved-system:v1";

const PRODUCTS = productData.products as Product[];
const STEPS = productData.steps as StepDefinition[];

function buildSeedState(): BundleState {
  return {
    selections: structuredClone(
      productData.seedSelections
    ) as Selections,
    openStepId: productData.seedOpenStepId,
    planProductId: productData.seedPlanProductId,
  };
}

// ---- Reducer -----------------------------------------------------------

type Action =
  | { type: "SET_OPEN_STEP"; stepId: string }
  | { type: "SELECT_VARIANT"; productId: string; variantId: string }
  | {
      type: "SET_QUANTITY";
      productId: string;
      variantId: string;
      quantity: number;
    }
  | { type: "SELECT_PLAN"; productId: string }
  | { type: "RESTORE"; state: BundleState }
  | { type: "RESET" };

function clampQuantity(product: Product, quantity: number): number {
  const min = product.minQuantity ?? 0;
  if (quantity < min) return min;
  if (quantity > 20) return 20;
  return quantity;
}

function reducer(state: BundleState, action: Action): BundleState {
  switch (action.type) {
    case "SET_OPEN_STEP":
      return { ...state, openStepId: action.stepId };

    case "SELECT_VARIANT": {
      const sel = state.selections[action.productId];
      if (!sel) return state;
      return {
        ...state,
        selections: {
          ...state.selections,
          [action.productId]: {
            ...sel,
            activeVariantId: action.variantId,
          },
        },
      };
    }

    case "SET_QUANTITY": {
      const product = PRODUCTS.find((p) => p.id === action.productId);
      const sel = state.selections[action.productId];
      if (!product || !sel) return state;
      const quantity = clampQuantity(product, action.quantity);
      return {
        ...state,
        selections: {
          ...state.selections,
          [action.productId]: {
            ...sel,
            variants: {
              ...sel.variants,
              [action.variantId]: quantity,
            },
          },
        },
      };
    }

    case "SELECT_PLAN": {
      // Plan is single-select: chosen plan gets quantity 1, all sibling
      // plan products are zeroed out.
      const planProducts = PRODUCTS.filter((p) => p.categoryId === "plan");
      const nextSelections = { ...state.selections };
      for (const p of planProducts) {
        const sel = nextSelections[p.id];
        if (!sel) continue;
        nextSelections[p.id] = {
          ...sel,
          variants: { ...sel.variants, default: p.id === action.productId ? 1 : 0 },
        };
      }
      return {
        ...state,
        selections: nextSelections,
        planProductId: action.productId,
      };
    }

    case "RESTORE":
      return action.state;

    case "RESET":
      return buildSeedState();

    default:
      return state;
  }
}

// ---- Context -------------------------------------------------------------

interface BundleContextValue {
  state: BundleState;
  products: Product[];
  steps: StepDefinition[];
  setOpenStep: (stepId: string) => void;
  selectVariant: (productId: string, variantId: string) => void;
  setQuantity: (productId: string, variantId: string, quantity: number) => void;
  selectPlan: (productId: string) => void;
  saveForLater: () => void;
  hasSavedSystem: boolean;
  resetToSeed: () => void;
}

export const BundleContext = createContext<BundleContextValue | null>(null);
export type { BundleContextValue };

function loadInitialState(): BundleState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BundleState;
      if (parsed && parsed.selections && parsed.openStepId) {
        return parsed;
      }
    }
  } catch {
    // Corrupt or inaccessible storage — fall back to the seed.
  }
  return buildSeedState();
}

export function BundleProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  // Recomputed on every render (cheap synchronous read) so it stays accurate
  // right after saveForLater() runs, without fighting exhaustive-deps over
  // an intentionally state-triggered-but-state-independent check.
  let hasSavedSystem = false;
  try {
    hasSavedSystem = localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    hasSavedSystem = false;
  }

  const setOpenStep = useCallback(
    (stepId: string) => dispatch({ type: "SET_OPEN_STEP", stepId }),
    []
  );

  const selectVariant = useCallback(
    (productId: string, variantId: string) =>
      dispatch({ type: "SELECT_VARIANT", productId, variantId }),
    []
  );

  const setQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) =>
      dispatch({ type: "SET_QUANTITY", productId, variantId, quantity }),
    []
  );

  const selectPlan = useCallback(
    (productId: string) => dispatch({ type: "SELECT_PLAN", productId }),
    []
  );

  const saveForLater = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage may be unavailable (private mode, quota) — fail quietly,
      // the rest of the app keeps working from in-memory state.
    }
  }, [state]);

  const resetToSeed = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    dispatch({ type: "RESET" });
  }, []);

  const value: BundleContextValue = {
    state,
    products: PRODUCTS,
    steps: STEPS,
    setOpenStep,
    selectVariant,
    setQuantity,
    selectPlan,
    saveForLater,
    hasSavedSystem,
    resetToSeed,
  };

  return (
    <BundleContext.Provider value={value}>{children}</BundleContext.Provider>
  );
}
