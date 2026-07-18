// Category a product belongs to. These map 1:1 to the review panel's
// subheadings (Cameras, Sensors, Accessories, Plan) and drive which
// builder step a product is offered in.
export type CategoryId = "cameras" | "sensors" | "accessories" | "plan";

export interface ProductVariant {
  id: string;
  label: string; // e.g. "White", "Black"
  swatch: string; // CSS color used for the little swatch dot
}

export interface Product {
  id: string;
  categoryId: CategoryId;
  title: string;
  description: string;
  image: string; // path under /public or an emoji/placeholder key
  learnMoreUrl: string;
  price: number; // active price (per unit)
  compareAtPrice?: number; // original price, shown struck-through
  badge?: string; // e.g. "Save 22%"
  variants?: ProductVariant[]; // omit for single-variant products
  /** Minimum quantity allowed for the (only) variant. Used for "required" items like the hub. */
  minQuantity?: number;
  /** Monthly recurring price, only meaningful for plan products. */
  pricePerMonth?: number;
  compareAtPricePerMonth?: number;
  required?: boolean;
}

export interface StepDefinition {
  id: string;
  categoryId: CategoryId;
  stepNumber: number;
  title: string;
  icon: "camera" | "shield" | "sensor" | "plus";
}

// ---- Selection state -------------------------------------------------

/** Per-variant quantity. Products without variants use the "default" key. */
export type VariantQuantities = Record<string, number>;

export interface ProductSelection {
  activeVariantId: string;
  variants: VariantQuantities;
}

export type Selections = Record<string, ProductSelection>;

export interface BundleState {
  selections: Selections;
  openStepId: string;
  planProductId: string | null;
}
