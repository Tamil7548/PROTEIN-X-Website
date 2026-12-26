import { Plus, ArrowUpRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CATEGORY_FILTERS,
  PRODUCTS,
  type Product,
  type ProductCategory,
  type SortOption,
} from '../data/products';
import { ProductArtwork } from './ProductArtwork';

interface ProductCatalogProps {
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCatalog({ onSelectProduct, onQuickAdd }: ProductCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? [...PRODUCTS]
        : PRODUCTS.filter((product) => product.category === activeCategory);

    if (sortBy === 'price-asc') {
      base.sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'protein-desc') {
      base.sort((a, b) => b.proteinPerServing - a.proteinPerServing);
    }

    return base;
  }, [activeCategory, sortBy]);

  return (
    <section id="products" className="bg-[#F4F4F1] py-20 sm:py-24 lg:py-28 scroll-mt-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-[#55555C] mb-3">
              The Full Lineup · {PRODUCTS.length} Drops
            </p>
            <h2 className="font-display text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0D0D0F]">
              Everything we make, built to mix, snap, or crack cold.
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-[1.6] text-[#55555C]">
            Click any drop to inspect nutrition facts, switch pack sizes, or toss straight into
            your bag. Free shipping kicks in at $60.
          </p>
        </div>

        {/* Interactive segmented filter bar + sort select */}
        <div className="mt-10 flex flex-col gap-4 border-y border-black/10 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter products by category"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F] ${
                    isActive
                      ? 'bg-[#0D0D0F] text-[#C8FF2E]'
                      : 'bg-transparent text-[#55555C] hover:bg-black/5 hover:text-[#0D0D0F]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label
              htmlFor="product-sort"
              className="font-mono text-xs text-[#55555C] whitespace-nowrap"
            >
              Sort
            </label>
            <select
              id="product-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[40px] rounded-lg border border-black/12 bg-white px-3 py-2 text-sm font-semibold text-[#0D0D0F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="protein-desc">Highest Protein</option>
            </select>
          </div>
        </div>

        {/* Uniform 3-column product grid */}
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                {/* Uniform 4:3 visual container */}
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  aria-label={`View details for ${product.name}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EAEAE5] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F1]"
                >
                  <ProductArtwork product={product} />

                  <span className="pointer-events-none absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0D0D0F] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                {/* Unboxed clean metadata line (no pill spam) */}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#55555C] min-w-0 truncate">
                    <span className="font-mono">{product.categoryLabel}</span>
                    {product.tag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#0D0D0F]">{product.tag}</span>
                      </>
                    )}
                  </div>
                  <span className="font-mono text-xs text-[#55555C] tabular-nums whitespace-nowrap shrink-0">
                    {product.proteinPerServing}g protein
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="mt-1.5 block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F] rounded"
                >
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#0D0D0F] group-hover:underline underline-offset-4 decoration-black/25">
                    {product.name}
                  </h3>
                </button>

                <p className="mt-1.5 text-sm leading-[1.55] text-[#55555C] line-clamp-2">
                  {product.tagline}
                </p>
              </div>

              {/* Aligned price baseline + quick add action */}
              <div className="mt-5 flex items-center justify-between gap-4 border-t border-black/10 pt-4">
                <div>
                  <span className="font-mono text-base font-medium text-[#0D0D0F] tabular-nums">
                    ${product.basePrice}
                  </span>
                  <span className="ml-2 text-xs text-[#55555C]">
                    {product.variants[0].servingsLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onQuickAdd(product)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0D0D0F] px-3.5 py-2 text-xs font-semibold text-[#F4F4F1] whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#C8FF2E] hover:text-[#0D0D0F] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F1]"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Quick Add</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="mt-12 rounded-2xl border border-black/10 bg-white/60 p-12 text-center">
            <p className="font-display text-lg font-bold text-[#0D0D0F]">No drops in this filter.</p>
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="mt-4 rounded-lg bg-[#0D0D0F] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              Show all drops
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
