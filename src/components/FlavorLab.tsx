import { Plus } from 'lucide-react';
import { useState } from 'react';
import { FLAVOR_PROFILES, PRODUCTS, type Product } from '../data/products';
import { ProductArtwork } from './ProductArtwork';

interface FlavorLabProps {
  onAddProduct: (product: Product) => void;
  onInspectProduct: (product: Product) => void;
}

export function FlavorLab({ onAddProduct, onInspectProduct }: FlavorLabProps) {
  const [activeId, setActiveId] = useState(FLAVOR_PROFILES[0].id);

  const activeFlavor =
    FLAVOR_PROFILES.find((flavor) => flavor.id === activeId) ?? FLAVOR_PROFILES[0];
  const matchedProduct =
    PRODUCTS.find((product) => product.id === activeFlavor.productId) ?? PRODUCTS[0];

  const meters = [
    { label: 'Sweetness', value: activeFlavor.sweetness },
    { label: 'Creamy Richness', value: activeFlavor.richness },
    { label: 'Crisp Brightness', value: activeFlavor.brightness },
  ];

  return (
    <section
      id="flavors"
      className="border-t border-black/10 bg-[#EAEAE5] py-20 sm:py-24 lg:py-28 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-[#55555C] mb-3">
              Flavor Lab · Taste before you tub
            </p>
            <h2 className="font-display text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0D0D0F]">
              Pick your vibe. See the exact flavor profile.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Select a flavor profile"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FLAVOR_PROFILES.map((flavor) => {
              const isSelected = flavor.id === activeFlavor.id;
              return (
                <button
                  key={flavor.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(flavor.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F] ${
                    isSelected
                      ? 'bg-[#0D0D0F] text-[#F4F4F1]'
                      : 'bg-white/60 text-[#55555C] hover:bg-white hover:text-[#0D0D0F]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: flavor.accentColor }}
                    aria-hidden="true"
                  />
                  <span>{flavor.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 overflow-hidden rounded-2xl border border-black/10 bg-[#F4F4F1] p-5 sm:p-8 lg:grid-cols-12 lg:gap-10">
          {/* Matched visual */}
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onInspectProduct(matchedProduct)}
              aria-label={`Inspect ${matchedProduct.name}`}
              className="group relative block aspect-[4/3] h-full min-h-[260px] w-full overflow-hidden rounded-xl bg-[#EAEAE5] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F]"
            >
              <ProductArtwork product={matchedProduct} />
            </button>
          </div>

          {/* Tasting notes + compositor-animated meter bars */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#55555C]">
                <span>{matchedProduct.series}</span>
                <span className="tabular-nums">{activeFlavor.macros.serving}</span>
              </div>

              <h3 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0D0D0F]">
                {activeFlavor.name}
              </h3>

              <p className="mt-3 max-w-2xl text-[15px] leading-[1.65] text-[#55555C]">
                {activeFlavor.tastingNotes}
              </p>

              <div className="mt-6 grid grid-cols-3 gap-4 border-y border-black/10 py-4">
                <div>
                  <div className="font-mono text-xl font-medium text-[#0D0D0F] tabular-nums">
                    {activeFlavor.macros.protein}
                  </div>
                  <div className="text-xs text-[#55555C]">Protein</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-medium text-[#0D0D0F] tabular-nums">
                    {activeFlavor.macros.sugar}
                  </div>
                  <div className="text-xs text-[#55555C]">Sugar</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-medium text-[#0D0D0F] tabular-nums">
                    {activeFlavor.macros.calories}
                  </div>
                  <div className="text-xs text-[#55555C]">Calories</div>
                </div>
              </div>

              {/* Sensory bars using GPU transform scaleX */}
              <div className="mt-6 space-y-4">
                {meters.map((meter) => (
                  <div key={meter.label}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#0D0D0F]">{meter.label}</span>
                      <span className="font-mono tabular-nums text-[#55555C]">{meter.value}/100</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-black/8">
                      <div
                        className="h-full origin-left rounded-full transition-transform duration-300"
                        style={{
                          transform: `scaleX(${meter.value / 100})`,
                          backgroundColor: '#0D0D0F',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <span className="font-mono text-xs text-[#55555C]">Texture</span>
                  <p className="mt-1 font-semibold text-[#0D0D0F]">{activeFlavor.textureNote}</p>
                </div>
                <div>
                  <span className="font-mono text-xs text-[#55555C]">Best paired with</span>
                  <p className="mt-1 font-semibold text-[#0D0D0F]">{activeFlavor.pairing}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onAddProduct(matchedProduct)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#C8FF2E] px-5 py-2.5 text-sm font-semibold text-[#0D0D0F] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#B8F21D] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F]"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add {matchedProduct.name} — ${matchedProduct.basePrice}</span>
              </button>

              <button
                type="button"
                onClick={() => onInspectProduct(matchedProduct)}
                className="min-h-[44px] text-sm font-semibold text-[#0D0D0F] underline decoration-black/25 underline-offset-4 hover:decoration-[#0D0D0F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Full nutrition facts
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
