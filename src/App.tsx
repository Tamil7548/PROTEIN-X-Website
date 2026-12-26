/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Check } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { FlavorLab } from './components/FlavorLab';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { MissionSection } from './components/MissionSection';
import { Navbar } from './components/Navbar';
import { OrderTracker } from './components/OrderTracker';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StandardsSection } from './components/StandardsSection';
import type { Product, ProductVariant } from './data/products';

const CART_STORAGE_KEY = 'proteinx_bag_v1';

export default function App() {
  const [bagItems, setBagItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [bagOpen, setBagOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleAddToBag = useCallback((product: Product, variant?: ProductVariant) => {
    const chosenVariant = variant ?? product.variants[0];
    const key = `${product.id}__${chosenVariant.id}`;

    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { key, product, variant: chosenVariant, quantity: 1 }];
    });

    setToastMessage(`Added ${product.name} (${chosenVariant.label})`);
  }, []);

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearBag = useCallback(() => {
    setBagItems([]);
  }, []);

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#F4F4F1] text-[#0D0D0F]">
      <Navbar bagCount={bagCount} onOpenBag={() => setBagOpen(true)} />

      <main>
        <Hero />
        <MissionSection />
        <ProductCatalog
          onSelectProduct={setSelectedProduct}
          onQuickAdd={(product) => handleAddToBag(product)}
        />
        <FlavorLab
          onAddProduct={(product) => handleAddToBag(product)}
          onInspectProduct={setSelectedProduct}
        />
        <StandardsSection />
        <OrderTracker externalOrderId={trackedOrderId} />
      </main>

      <Footer />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClear={handleClearBag}
        onOrderCreated={(orderId) => {
          setTrackedOrderId(orderId);
          const el = document.getElementById('track');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Non-intrusive add-to-bag toast feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl bg-[#0D0D0F] px-4 py-3 text-sm font-semibold text-[#F4F4F1] shadow-xl border border-white/10"
        >
          <Check className="h-4 w-4 text-[#C8FF2E] shrink-0" aria-hidden="true" />
          <span className="max-w-[260px] truncate">{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setBagOpen(true);
            }}
            className="ml-1 font-mono text-xs text-[#C8FF2E] underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}
