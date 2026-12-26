import {
  Check,
  CheckCircle2,
  Copy,
  Landmark,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  CreditCard,
  Trash2,
  X,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { createOrderWithTracking, getPaymentSettings } from '../services/orderService';
import {
  EMAIL_PATTERN,
  LIMITS,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
  type PaymentSettings,
} from '../types/orders';
import type { Product, ProductVariant } from '../data/products';
import { ProductArtwork } from './ProductArtwork';

export interface CartItem {
  key: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onOrderCreated: (orderId: string) => void;
}

const FREE_SHIPPING_THRESHOLD = 60;

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onOrderCreated,
}: CartDrawerProps) {
  const { user, signInWithGoogle, authError } = useAuth();
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (user) {
      if (!fullName && user.displayName) setFullName(user.displayName);
      if (!email && user.email) setEmail(user.email);
    }
  }, [user, fullName, email]);

  useEffect(() => {
    if (!open || step !== 'checkout' || !user) return;
    let active = true;
    setSettingsLoading(true);
    getPaymentSettings()
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch(() => {
        if (active) setSettings(null);
      })
      .finally(() => {
        if (active) setSettingsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, step, user]);

  useEffect(() => {
    if (!open && step === 'confirmed') {
      setStep('bag');
    }
  }, [open, step]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 7;
  const total = subtotal + shipping;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shipProgress = Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard may be blocked in some contexts
    }
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setFormError('Please sign in with Google to place and save your order.');
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedAddress = address.trim();
    const trimmedRef = paymentRef.trim();

    if (trimmedName.length < LIMITS.customerNameMin) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (trimmedAddress.length < LIMITS.shippingAddressMin) {
      setFormError('Please enter your shipping street, city, and postal code.');
      return;
    }
    if (trimmedRef && trimmedRef.length < 4) {
      setFormError('Bank transfer / UTR reference must be at least 4 characters (or leave blank to submit later).');
      return;
    }

    const itemSummary = items
      .map((i) => `${i.quantity}× ${i.product.name} (${i.variant.label})`)
      .join(', ');
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

    setFormError('');
    setSubmitting(true);
    try {
      const createdId = await createOrderWithTracking({
        customerName: trimmedName,
        customerEmail: trimmedEmail,
        shippingAddress: trimmedAddress,
        itemSummary,
        itemCount,
        totalAmount: total,
        paymentMethod,
        paymentRef: trimmedRef,
      });

      setOrderTotal(total);
      setOrderId(createdId);
      setPaymentRef('');
      onClear();
      setStep('confirmed');
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Could not place your order. Please try again.';
      setFormError(msg.includes('permission') ? 'Please verify your Google account email and try again.' : msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#F4F4F1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-xl font-bold text-[#0D0D0F]">
              {step === 'bag'
                ? 'Your Bag'
                : step === 'checkout'
                  ? 'Payment & Checkout'
                  : 'Order Placed'}
            </h2>
            {step === 'bag' && (
              <span className="font-mono text-xs text-[#55555C] tabular-nums">
                ({items.reduce((sum, i) => sum + i.quantity, 0)})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 text-[#0D0D0F] hover:bg-black/5 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        {step === 'bag' && items.length > 0 && (
          <div className="border-b border-black/10 bg-[#EAEAE5] px-6 py-3">
            <p className="text-xs font-semibold text-[#0D0D0F]">
              {remainingForFreeShip > 0
                ? `Add $${remainingForFreeShip} more for free shipping.`
                : 'Unlocked: Free standard shipping on this drop.'}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full origin-left rounded-full bg-[#0D0D0F] transition-transform duration-300"
                style={{ transform: `scaleX(${shipProgress})` }}
              />
            </div>
          </div>
        )}

        {/* Drawer body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-8">
              <CheckCircle2 className="h-12 w-12 text-[#0D0D0F]" aria-hidden="true" />
              <h3 className="mt-4 font-display text-2xl font-bold text-[#0D0D0F]">
                Order saved, {fullName.split(' ')[0] || 'friend'}.
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-[1.6] text-[#55555C]">
                Your tracking code is{' '}
                <span className="font-mono font-medium text-[#0D0D0F]">{orderId}</span>. Use it
                anytime in <span className="font-semibold text-[#0D0D0F]">Track Order</span> to
                check payment verification and delivery progress.
              </p>

              <div className="mt-6 w-full rounded-xl border border-black/10 bg-white p-4 text-left text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-[#55555C]">Order ID</span>
                  <span className="font-mono font-medium text-[#0D0D0F]">{orderId}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#55555C]">Method</span>
                  <span className="font-semibold text-[#0D0D0F]">
                    {PAYMENT_METHOD_LABELS[paymentMethod]}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#55555C]">Total amount</span>
                  <span className="font-mono font-medium text-[#0D0D0F] tabular-nums">
                    ${orderTotal}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#55555C]">Shipping to</span>
                  <span className="max-w-[180px] truncate text-right font-semibold text-[#0D0D0F]">
                    {address}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onOrderCreated(orderId);
                  onClose();
                }}
                className="mt-6 min-h-[48px] w-full rounded-lg bg-[#C8FF2E] px-6 py-3 text-sm font-semibold text-[#0D0D0F] hover:bg-[#B8F21D] cursor-pointer"
              >
                Track Order {orderId}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 min-h-[40px] w-full text-xs font-semibold text-[#55555C] hover:text-[#0D0D0F] cursor-pointer"
              >
                Continue shopping
              </button>
            </div>
          ) : step === 'checkout' ? (
            <div className="space-y-5">
              {!user ? (
                <div className="rounded-xl border border-black/10 bg-white p-5">
                  <h3 className="font-display text-lg font-bold text-[#0D0D0F]">
                    Sign in to pay & track your order
                  </h3>
                  <p className="mt-1.5 text-xs leading-[1.6] text-[#55555C]">
                    We link each order to your verified Google account so only you can view your
                    shipping address and submit your bank transfer reference.
                  </p>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="mt-4 min-h-[46px] w-full rounded-lg bg-[#0D0D0F] px-5 py-2.5 text-sm font-semibold text-[#C8FF2E] hover:bg-[#232328] cursor-pointer"
                  >
                    Sign in with Google
                  </button>
                  {authError && (
                    <p role="alert" className="mt-2 text-xs text-[#B42318]">
                      {authError}
                    </p>
                  )}
                </div>
              ) : (
                <form id="px-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
                  {/* Payment Method Selector */}
                  <div>
                    <p className="mb-2 font-mono text-xs text-[#55555C]">Payment Method</p>
                    <div className="grid grid-cols-1 gap-2">
                      {(
                        [
                          {
                            id: 'bank_transfer' as const,
                            label: 'Direct Bank Transfer',
                            hint: 'ACH / NEFT / IMPS to merchant account',
                            Icon: Landmark,
                          },
                          {
                            id: 'upi' as const,
                            label: 'UPI / Instant Bank Alias',
                            hint: 'Pay via UPI ID & submit UTR reference',
                            Icon: Smartphone,
                          },
                          {
                            id: 'card_preview' as const,
                            label: 'Gateway Checkout (Preview)',
                            hint: 'Stripe / Razorpay integration placeholder',
                            Icon: CreditCard,
                          },
                        ]
                      ).map(({ id, label, hint, Icon }) => {
                        const selected = paymentMethod === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setPaymentMethod(id)}
                            className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                              selected
                                ? 'border-[#0D0D0F] bg-[#0D0D0F] text-[#F4F4F1]'
                                : 'border-black/12 bg-white text-[#0D0D0F] hover:border-black/35'
                            }`}
                          >
                            <Icon
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                selected ? 'text-[#C8FF2E]' : 'text-[#55555C]'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold">{label}</div>
                              <div
                                className={`text-xs ${
                                  selected ? 'text-[#C2C2C9]' : 'text-[#55555C]'
                                }`}
                              >
                                {hint}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Merchant Bank / UPI Instructions Box */}
                  {paymentMethod !== 'card_preview' && (
                    <div className="rounded-xl border border-black/10 bg-[#EAEAE5] p-4 text-xs">
                      {settingsLoading ? (
                        <div className="flex items-center gap-2 text-[#55555C]">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Loading merchant payment details...</span>
                        </div>
                      ) : settings?.configured ? (
                        <div className="space-y-2.5">
                          <div className="font-semibold text-[#0D0D0F]">
                            Send <span className="font-mono tabular-nums">${total}</span> to:
                          </div>

                          {paymentMethod === 'bank_transfer' && settings.bankName && (
                            <div className="space-y-1.5 rounded-lg bg-white p-3">
                              {settings.accountHolder && (
                                <div className="flex justify-between gap-2">
                                  <span className="text-[#55555C]">Account Holder</span>
                                  <span className="font-semibold text-[#0D0D0F] text-right">
                                    {settings.accountHolder}
                                  </span>
                                </div>
                              )}
                              <div className="flex justify-between gap-2">
                                <span className="text-[#55555C]">Bank</span>
                                <span className="font-semibold text-[#0D0D0F] text-right">
                                  {settings.bankName}
                                </span>
                              </div>
                              {settings.accountNumber && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[#55555C]">Account #</span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy('account', settings.accountNumber)}
                                    className="inline-flex items-center gap-1 font-mono font-medium text-[#0D0D0F] hover:underline cursor-pointer"
                                  >
                                    <span>{settings.accountNumber}</span>
                                    {copiedField === 'account' ? (
                                      <Check className="h-3.5 w-3.5" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                </div>
                              )}
                              {settings.routingOrIfsc && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[#55555C]">IFSC / Routing</span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy('routing', settings.routingOrIfsc)}
                                    className="inline-flex items-center gap-1 font-mono font-medium text-[#0D0D0F] hover:underline cursor-pointer"
                                  >
                                    <span>{settings.routingOrIfsc}</span>
                                    {copiedField === 'routing' ? (
                                      <Check className="h-3.5 w-3.5" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {paymentMethod === 'upi' && settings.upiId && (
                            <div className="flex items-center justify-between rounded-lg bg-white p-3">
                              <span className="text-[#55555C]">UPI ID</span>
                              <button
                                type="button"
                                onClick={() => handleCopy('upi', settings.upiId)}
                                className="inline-flex items-center gap-1.5 font-mono font-medium text-[#0D0D0F] hover:underline cursor-pointer"
                              >
                                <span>{settings.upiId}</span>
                                {copiedField === 'upi' ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          )}

                          {settings.instructions && (
                            <p className="leading-[1.55] text-[#55555C]">{settings.instructions}</p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5 text-[#55555C]">
                          <p className="font-semibold text-[#0D0D0F]">
                            Bank receiving details not published yet.
                          </p>
                          <p className="leading-[1.55]">
                            You can still place your order now and submit your bank transfer / UTR
                            reference inside <span className="font-semibold text-[#0D0D0F]">Track Order</span> once the merchant adds their receiving account in the Merchant Console.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {paymentMethod === 'card_preview' && (
                    <div className="rounded-xl border border-black/10 bg-[#EAEAE5] p-4 text-xs leading-[1.6] text-[#55555C]">
                      No live card charge occurs in preview mode. To accept automated card or ACH
                      payouts straight to your bank account in production, connect Stripe or
                      Razorpay webhooks via a server-side endpoint.
                    </div>
                  )}

                  {/* Transaction / UTR Reference Input */}
                  {paymentMethod !== 'card_preview' && (
                    <div>
                      <label
                        htmlFor="checkout-ref"
                        className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
                      >
                        Transaction / UTR Reference ID{' '}
                        <span className="font-normal text-[#55555C]">(optional now)</span>
                      </label>
                      <input
                        id="checkout-ref"
                        type="text"
                        maxLength={LIMITS.paymentRefMax}
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        placeholder="e.g., UTR428910394812"
                        className="min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3.5 font-mono text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
                    >
                      Full name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      maxLength={LIMITS.customerNameMax}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Maya Chen"
                      className="min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3.5 text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
                    >
                      Email address
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      maxLength={LIMITS.customerEmailMax}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="maya@example.com"
                      className="min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3.5 text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
                    >
                      Delivery address
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      maxLength={LIMITS.shippingAddressMax}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="420 Bedford Ave, Brooklyn, NY 11249"
                      className="min-h-[44px] w-full rounded-lg border border-black/15 bg-white px-3.5 text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-semibold text-[#B42318]">
                      {formError}
                    </p>
                  )}

                  <div className="rounded-xl border border-black/10 bg-white p-4 text-sm">
                    <div className="flex justify-between py-1 text-[#55555C]">
                      <span>Items subtotal</span>
                      <span className="font-mono tabular-nums">${subtotal}</span>
                    </div>
                    <div className="flex justify-between py-1 text-[#55555C]">
                      <span>Shipping</span>
                      <span className="font-mono tabular-nums">
                        {shipping === 0 ? 'Free' : `$${shipping}`}
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-black/10 pt-2 font-semibold text-[#0D0D0F]">
                      <span>Total due</span>
                      <span className="font-mono tabular-nums">${total}</span>
                    </div>
                  </div>
                </form>
              )}
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-[#55555C]/60" aria-hidden="true" />
              <p className="mt-4 font-display text-xl font-bold text-[#0D0D0F]">
                Your bag is empty.
              </p>
              <p className="mt-2 max-w-[240px] text-sm text-[#55555C]">
                Add a matcha tub, a crunch bar box, or the starter drop kit to get going.
              </p>
              <a
                href="#products"
                onClick={onClose}
                className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[#C8FF2E] px-5 py-2.5 text-sm font-semibold text-[#0D0D0F] hover:bg-[#B8F21D]"
              >
                Browse products
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-black/10">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#EAEAE5]">
                    <ProductArtwork product={item.product} />
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#0D0D0F] truncate">
                          {item.product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemove(item.key)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-[#55555C] hover:text-[#0D0D0F] cursor-pointer p-0.5"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-[#55555C]">{item.variant.label}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-black/12 bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.product.name}`}
                          className="flex h-8 w-8 items-center justify-center text-[#0D0D0F] hover:bg-black/5 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center font-mono text-xs font-medium tabular-nums text-[#0D0D0F]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`Increase quantity of ${item.product.name}`}
                          className="flex h-8 w-8 items-center justify-center text-[#0D0D0F] hover:bg-black/5 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-medium tabular-nums text-[#0D0D0F]">
                        ${item.variant.price * item.quantity}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer actions */}
        {step === 'bag' && items.length > 0 && (
          <div className="border-t border-black/10 bg-[#F4F4F1] px-6 py-5">
            <div className="mb-1 flex justify-between text-sm text-[#55555C]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">${subtotal}</span>
            </div>
            <div className="mb-4 flex justify-between text-sm text-[#55555C]">
              <span>Shipping</span>
              <span className="font-mono tabular-nums">
                {shipping === 0 ? 'Free' : `$${shipping}`}
              </span>
            </div>
            <div className="mb-4 flex justify-between border-t border-black/10 pt-3 font-semibold text-[#0D0D0F]">
              <span>Total</span>
              <span className="font-mono text-base tabular-nums">${total}</span>
            </div>
            <button
              type="button"
              onClick={() => setStep('checkout')}
              className="min-h-[48px] w-full rounded-lg bg-[#C8FF2E] px-6 py-3 text-sm font-semibold text-[#0D0D0F] transition-all duration-150 hover:bg-[#B8F21D] active:scale-[0.98] cursor-pointer"
            >
              Proceed to Payment
            </button>
          </div>
        )}

        {step === 'checkout' && (
          <div className="flex flex-col gap-2 border-t border-black/10 bg-[#F4F4F1] px-6 py-5">
            {user && (
              <button
                type="submit"
                form="px-checkout-form"
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#C8FF2E] px-6 py-3 text-sm font-semibold text-[#0D0D0F] transition-all duration-150 hover:bg-[#B8F21D] disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? 'Saving Order...' : `Place Order — $${total}`}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setStep('bag')}
              className="min-h-[40px] w-full text-xs font-semibold text-[#55555C] hover:text-[#0D0D0F] cursor-pointer"
            >
              Back to Bag
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
