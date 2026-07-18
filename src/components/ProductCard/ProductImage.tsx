import { useState, type ReactElement } from "react";
import type { CategoryId } from "../../types/product";

const ICONS: Record<CategoryId, ReactElement> = {
  cameras: (
    <path d="M4 8.5h3l1.2-1.8h7.6L17 8.5h3a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z" />
  ),
  sensors: (
    <path d="M12 3v3M12 18v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M3 12h3M18 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
  ),
  accessories: (
    <path d="M6 3.5h9l3 3v14H6z M9 3.5v4h6v-4" />
  ),
  plan: <path d="M12 3 4.5 6v6c0 4.6 3.2 8.4 7.5 9 4.3-.6 7.5-4.4 7.5-9V6L12 3Z" />,
};

// Extensions tried in order for each product's image key, e.g.
// "cam-v4" -> /products/cam-v4.png, then .jpg, then .webp.
const EXTENSIONS = ["png", "jpg", "jpeg", "webp"];

interface ProductImageProps {
  categoryId: CategoryId;
  title: string;
  /** Matches the "image" key in products.json, e.g. "cam-v4". */
  image?: string;
  className?: string;
}

// Renders the real product photo from /public/products/<image>.<ext> when
// one is present. If the file is missing (404) or no `image` key was given,
// it falls back to a soft on-brand placeholder tile so the layout never
// breaks — this keeps products.json swappable without touching any
// component code.
export function ProductImage({ categoryId, title, image, className }: ProductImageProps) {
  const [extensionIndex, setExtensionIndex] = useState(0);
  const hasMoreExtensions = image && extensionIndex < EXTENSIONS.length;
  const wrapperClass = className ?? "h-16 w-16";

  if (hasMoreExtensions) {
    const src = `/products/${image}.${EXTENSIONS[extensionIndex]}`;
    return (
      <img
        src={src}
        alt={title}
        className={`rounded-lg object-cover ${wrapperClass}`}
        onError={() => setExtensionIndex((i) => i + 1)}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-lg bg-gradient-to-br from-panel to-brand-100 ${wrapperClass}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#5B4FE9"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
      >
        {ICONS[categoryId]}
      </svg>
    </div>
  );
}
