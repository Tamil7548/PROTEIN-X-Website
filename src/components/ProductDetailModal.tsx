import { Check, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product, ProductVariant } from '../data/products';
import { ProductArtwork } from './ProductArtwork';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product, variant: ProductVariant) => void;
}

export function ProductDetailModal({ product, onClose, onAddToBag }: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0].id);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ?? product.variants[0];

  const macroRows = [
    { label: 'Calories', value: `${product.nutrition.calories}` },
    { label: 'Protein', value: `${product.nutrition.protein}g` },
    { label: 'Total Carbs', value: `${product.nutrition.carbs}g` },
    { label: 'Dietary Fiber', value: `${product.nutrition.fiber}g` },
    { label: 'Total Sugar', value: `${product.nutrition.sugar}g` },
    { label: 'Total Fat', value: `${product.nutrition.fat}g` },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-[#F4F4F1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#0D0D0F] border border-black/10 hover:bg-[#0D0D0F] hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left sticky visual */}
          <div className="md:col-span-6 bg-[#EAEAE5]">
            <div className="aspect-[4/3] h-full w-full md:aspect-auto md:min-h-[460px]">
              <ProductArtwork product={product} />
            </div>
          </div>

          {/* Right contiguous purchase module */}
          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#55555C]">
                <span>{product.series}</span>
                <span aria-hidden="true">·</span>
                <span>{product.categoryLabel}</span>
              </div>

              <h2
                id="pdp-title"
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0D0D0F]"
              >
                {product.name}
              </h2>

              <div className="mt-2 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-medium text-[#0D0D0F] tabular-nums">
                  ${activeVariant.price}
                </span>
                <span className="text-xs text-[#55555C]">{activeVariant.servingsLabel}</span>
              </div>

              <p className="mt-4 text-sm leading-[1.65] text-[#55555C]">{product.description}</p>

              {/* Variant selector */}
              <div className="mt-6">
                <p className="font-mono text-xs text-[#55555C] mb-2.5">Select Pack Size</p>
                <div className="grid grid-cols-1 gap-2">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex min-h-[44px] items-center justify-between rounded-lg border px-4 py-2.5 text-left text-sm transition-all duration-150 cursor-pointer ${
                          selected
                            ? 'border-[#0D0D0F] bg-[#0D0D0F] text-[#F4F4F1]'
                            : 'border-black/12 bg-white text-[#0D0D0F] hover:border-black/35'
                        }`}
                      >
                        <span className="font-semibold">{variant.label}</span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            selected ? 'text-[#C8FF2E]' : 'text-[#55555C]'
                          }`}
                        >
                          ${variant.price} · {variant.servingsLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clean unboxed highlights */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#0D0D0F]">
                {product.badges.map((badge) => (
                  <span key={badge} className="inline-flex items-center gap-1 font-semibold">
                    <Check className="h-3.5 w-3.5 text-[#0D0D0F]" aria-hidden="true" />
                    {badge}
                  </span>
                ))}
              </div>

              {/* Nutrition Facts */}
              <div className="mt-6 border-t border-black/10 pt-5">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="font-display text-sm font-bold text-[#0D0D0F]">
                    Nutrition Snapshot
                  </span>
                  <span className="font-mono text-xs text-[#55555C]">
                    Serving: {product.nutrition.servingSize}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-y-3 gap-x-4">
                  {macroRows.map((row) => (
                    <div key={row.label}>
                      <div className="font-mono text-base font-medium text-[#0D0D0F] tabular-nums">
                        {row.value}
                      </div>
                      <div className="text-[11px] text-[#55555C]">{row.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ingredients list */}
              <div className="mt-5 border-t border-black/10 pt-4">
                <p className="font-mono text-xs text-[#55555C] mb-1.5">What is inside</p>
                <p className="text-xs leading-[1.6] text-[#0D0D0F]">
                  {product.ingredients.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-black/10">
              <button
                type="button"
                onClick={() => {
                  onAddToBag(product, activeVariant);
                  onClose();
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#C8FF2E] px-6 py-3 text-sm font-semibold text-[#0D0D0F] transition-all duration-150 hover:bg-[#B8F21D] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F]"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add to Bag — ${activeVariant.price}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
