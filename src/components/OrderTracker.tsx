import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getOrderById,
  getTrackingById,
  listUserOrders,
  normalizeOrderId,
  submitPaymentReference,
} from '../services/orderService';
import {
  formatTimestamp,
  getShipmentStepIndex,
  LIMITS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  SHIPMENT_STATUS_LABELS,
  SHIPMENT_STEPS,
  type OrderRecord,
  type TrackingRecord,
} from '../types/orders';
import { MerchantConsole } from './MerchantConsole';

interface OrderTrackerProps {
  externalOrderId: string | null;
}

export function OrderTracker({ externalOrderId }: OrderTrackerProps) {
  const { user, authReady, isAdmin, signInWithGoogle, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'track' | 'merchant'>('track');
  const [searchInput, setSearchInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [tracked, setTracked] = useState<TrackingRecord | null>(null);
  const [trackedFullOrder, setTrackedFullOrder] = useState<OrderRecord | null>(null);

  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [loadingMyOrders, setLoadingMyOrders] = useState(false);

  const [refInput, setRefInput] = useState('');
  const [refSubmitting, setRefSubmitting] = useState(false);
  const [refMessage, setRefMessage] = useState<string | null>(null);

  const runLookup = useCallback(async (rawId: string) => {
    const cleanId = normalizeOrderId(rawId);
    if (!cleanId) {
      setLookupError('Enter your ProteinX Order ID (for example, PX-4821A).');
      return;
    }

    setSearchInput(cleanId);
    setSearching(true);
    setLookupError(null);
    setRefMessage(null);
    try {
      const [trackingDoc, fullOrderDoc] = await Promise.all([
        getTrackingById(cleanId),
        getOrderById(cleanId),
      ]);

      if (!trackingDoc) {
        setTracked(null);
        setTrackedFullOrder(null);
        setLookupError(`No order found with ID ${cleanId}. Double-check your confirmation receipt.`);
        return;
      }

      setTracked(trackingDoc);
      setTrackedFullOrder(fullOrderDoc);
      setRefInput(fullOrderDoc?.paymentRef ?? '');
    } catch {
      setLookupError('Unable to reach order tracking right now. Please try again.');
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    if (externalOrderId) {
      setActiveTab('track');
      void runLookup(externalOrderId);
    }
  }, [externalOrderId, runLookup]);

  const loadMyOrders = useCallback(async () => {
    if (!authReady || !user) {
      setMyOrders([]);
      return;
    }
    setLoadingMyOrders(true);
    try {
      const list = await listUserOrders(user.uid);
      setMyOrders(list);
    } catch {
      setMyOrders([]);
    } finally {
      setLoadingMyOrders(false);
    }
  }, [authReady, user]);

  useEffect(() => {
    void loadMyOrders();
  }, [loadMyOrders]);

  useEffect(() => {
    if (!isAdmin && activeTab === 'merchant') {
      setActiveTab('track');
    }
  }, [isAdmin, activeTab]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runLookup(searchInput);
  };

  const handleSubmitReference = async (e: FormEvent) => {
    e.preventDefault();
    if (!trackedFullOrder) return;
    setRefMessage(null);
    setRefSubmitting(true);
    try {
      await submitPaymentReference(trackedFullOrder.orderId, refInput);
      setRefMessage('Bank transfer reference submitted. Status moved to Pending Verification.');
      await Promise.all([runLookup(trackedFullOrder.orderId), loadMyOrders()]);
    } catch (error) {
      setRefMessage(
        error instanceof Error ? error.message : 'Could not update your payment reference.',
      );
    } finally {
      setRefSubmitting(false);
    }
  };

  const currentStepIndex = tracked ? getShipmentStepIndex(tracked.shipmentStatus) : -1;

  const canSubmitRef =
    Boolean(trackedFullOrder) &&
    user?.uid === trackedFullOrder?.ownerId &&
    ['awaiting_payment', 'pending_verification', 'issue_flagged'].includes(
      trackedFullOrder?.paymentStatus ?? '',
    ) &&
    ['placed', 'payment_verification'].includes(trackedFullOrder?.shipmentStatus ?? '');

  return (
    <section
      id="track"
      className="border-t border-black/10 bg-[#EAEAE5] py-20 sm:py-24 lg:py-28 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header + Auth/Console controls */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-[#55555C] mb-3">
              Live Order Tracking · Bank Transfer Verification
            </p>
            <h2 className="font-display text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0D0D0F]">
              Track every drop from transfer to doorstep.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAdmin && (
              <div
                role="tablist"
                aria-label="Order portal view"
                className="flex items-center gap-1 rounded-lg bg-white/70 p-1 border border-black/10"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'track'}
                  onClick={() => setActiveTab('track')}
                  className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'track'
                      ? 'bg-[#0D0D0F] text-[#C8FF2E]'
                      : 'text-[#55555C] hover:text-[#0D0D0F]'
                  }`}
                >
                  Track Order
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'merchant'}
                  onClick={() => setActiveTab('merchant')}
                  className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'merchant'
                      ? 'bg-[#0D0D0F] text-[#C8FF2E]'
                      : 'text-[#55555C] hover:text-[#0D0D0F]'
                  }`}
                >
                  Merchant Console
                </button>
              </div>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-black/12 bg-white px-3.5 text-xs font-semibold text-[#0D0D0F] whitespace-nowrap shrink-0 hover:bg-black/5 cursor-pointer"
              >
                <span className="max-w-[140px] truncate">{user.email}</span>
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0D0D0F] px-4 text-xs font-semibold text-[#C8FF2E] whitespace-nowrap shrink-0 hover:bg-[#232328] cursor-pointer"
              >
                <span>Sign in for My Orders</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-10">
          {activeTab === 'merchant' && isAdmin ? (
            <MerchantConsole />
          ) : (
            <div className="space-y-8">
              {/* Order ID Search Bar */}
              <div className="rounded-2xl border border-black/10 bg-[#F4F4F1] p-6 sm:p-8">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex flex-col gap-3 sm:flex-row sm:items-center"
                >
                  <div className="relative flex-1">
                    <label htmlFor="track-order-id" className="sr-only">
                      ProteinX Order ID
                    </label>
                    <Search
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55555C]"
                      aria-hidden="true"
                    />
                    <input
                      id="track-order-id"
                      type="text"
                      maxLength={LIMITS.orderIdMax}
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Enter Order ID (e.g., PX-4821A)"
                      className="min-h-[48px] w-full rounded-lg border border-black/15 bg-white pl-11 pr-4 font-mono text-sm uppercase text-[#0D0D0F] placeholder:normal-case placeholder:font-sans placeholder:text-[#71717A] focus:border-[#0D0D0F] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={searching}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#C8FF2E] px-6 text-sm font-semibold text-[#0D0D0F] whitespace-nowrap shrink-0 hover:bg-[#B8F21D] disabled:opacity-60 cursor-pointer"
                  >
                    {searching ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Truck className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{searching ? 'Checking...' : 'Track Order'}</span>
                  </button>
                </form>

                {lookupError && (
                  <p role="alert" className="mt-4 inline-flex items-center gap-2 text-sm text-[#B42318]">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{lookupError}</span>
                  </p>
                )}

                {/* Active Tracking Result */}
                {tracked && (
                  <div className="mt-8 border-t border-black/10 pt-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#55555C]">
                          <span className="font-medium text-[#0D0D0F]">{tracked.orderId}</span>
                          <span aria-hidden="true">·</span>
                          <span>{PAYMENT_METHOD_LABELS[tracked.paymentMethod]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">${tracked.totalAmount}</span>
                        </div>
                        <h3 className="mt-2 font-display text-2xl font-bold text-[#0D0D0F]">
                          {SHIPMENT_STATUS_LABELS[tracked.shipmentStatus]}
                        </h3>
                        <p className="mt-1 text-sm text-[#55555C]">{tracked.carrierNote}</p>
                      </div>

                      <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#0D0D0F]">
                          {tracked.paymentStatus === 'verified' ? (
                            <CheckCircle2 className="h-4 w-4 text-[#0D0D0F]" aria-hidden="true" />
                          ) : tracked.paymentStatus === 'issue_flagged' ? (
                            <AlertCircle className="h-4 w-4 text-[#B42318]" aria-hidden="true" />
                          ) : (
                            <Clock className="h-4 w-4 text-[#55555C]" aria-hidden="true" />
                          )}
                          <span>{PAYMENT_STATUS_LABELS[tracked.paymentStatus]}</span>
                        </span>
                        <span className="text-xs text-[#55555C]">
                          Estimated delivery:{' '}
                          <span className="font-semibold text-[#0D0D0F]">
                            {tracked.estimatedDelivery}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] text-[#55555C]">
                          Updated {formatTimestamp(tracked.updatedAt)}
                        </span>
                      </div>
                    </div>

                    {/* 6-step horizontal progress timeline */}
                    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
                      {SHIPMENT_STEPS.map((step, index) => {
                        const completed = index < currentStepIndex;
                        const active = index === currentStepIndex;
                        return (
                          <div
                            key={step.id}
                            className={`rounded-xl border p-4 ${
                              active
                                ? 'border-[#0D0D0F] bg-[#0D0D0F] text-[#F4F4F1]'
                                : completed
                                  ? 'border-black/15 bg-white text-[#0D0D0F]'
                                  : 'border-black/8 bg-transparent text-[#55555C]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`font-mono text-[11px] tabular-nums ${
                                  active ? 'text-[#C8FF2E]' : 'text-[#55555C]'
                                }`}
                              >
                                0{index + 1}
                              </span>
                              {(completed || active) && (
                                <Check
                                  className={`h-3.5 w-3.5 ${
                                    active ? 'text-[#C8FF2E]' : 'text-[#0D0D0F]'
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <div className="mt-2 font-display text-sm font-bold">{step.label}</div>
                            <p
                              className={`mt-1 text-[11px] leading-[1.45] ${
                                active ? 'text-[#C2C2C9]' : 'text-[#55555C]'
                              }`}
                            >
                              {step.detail}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Items summary */}
                    <div className="mt-6 flex flex-col gap-2 border-t border-black/10 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[#0D0D0F]">
                        <span className="font-semibold">Items ({tracked.itemCount}):</span>{' '}
                        <span className="text-[#55555C]">{tracked.itemSummary}</span>
                      </p>
                      {trackedFullOrder && (
                        <p className="text-xs text-[#55555C] shrink-0">
                          Ship to: <span className="font-semibold text-[#0D0D0F]">{trackedFullOrder.shippingAddress}</span>
                        </p>
                      )}
                    </div>

                    {/* Owner-only inline Bank Reference Submission */}
                    {canSubmitRef && trackedFullOrder && (
                      <form
                        onSubmit={handleSubmitReference}
                        className="mt-6 rounded-xl border border-black/10 bg-white p-5"
                      >
                        <div className="flex items-center gap-2 font-mono text-xs text-[#55555C]">
                          <ShieldCheck className="h-4 w-4 text-[#0D0D0F]" aria-hidden="true" />
                          <span>Owner Action · Submit Bank Transfer / UTR Reference</span>
                        </div>
                        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                          <label htmlFor="owner-utr-ref" className="sr-only">
                            Bank transfer or UTR reference number
                          </label>
                          <input
                            id="owner-utr-ref"
                            type="text"
                            required
                            maxLength={LIMITS.paymentRefMax}
                            value={refInput}
                            onChange={(e) => setRefInput(e.target.value)}
                            placeholder="Enter UTR or bank transfer reference ID"
                            className="min-h-[44px] flex-1 rounded-lg border border-black/15 bg-[#F4F4F1] px-3.5 font-mono text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={refSubmitting}
                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0D0D0F] px-5 text-sm font-semibold text-[#C8FF2E] hover:bg-[#232328] disabled:opacity-60 cursor-pointer shrink-0"
                          >
                            {refSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            <span>{refSubmitting ? 'Submitting...' : 'Submit Reference'}</span>
                          </button>
                        </div>
                        {refMessage && (
                          <p className="mt-2.5 text-xs font-semibold text-[#0D0D0F]">
                            {refMessage}
                          </p>
                        )}
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Signed-in customer's saved orders list */}
              {user && (
                <div className="rounded-2xl border border-black/10 bg-[#F4F4F1] p-6 sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-xl font-bold text-[#0D0D0F]">Your Orders</h3>
                    <span className="font-mono text-xs text-[#55555C] tabular-nums">
                      {myOrders.length} saved
                    </span>
                  </div>

                  {loadingMyOrders ? (
                    <div className="mt-4 flex items-center gap-2 text-sm text-[#55555C]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading your orders...</span>
                    </div>
                  ) : myOrders.length === 0 ? (
                    <p className="mt-3 text-sm text-[#55555C]">
                      Orders placed while signed in as{' '}
                      <span className="font-semibold text-[#0D0D0F]">{user.email}</span> appear
                      here for one-click tracking.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-black/10">
                      {myOrders.map((order) => (
                        <div
                          key={order.orderId}
                          className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between first:pt-2 last:pb-0"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#55555C]">
                              <span className="font-medium text-[#0D0D0F]">{order.orderId}</span>
                              <span aria-hidden="true">·</span>
                              <span>{PAYMENT_STATUS_LABELS[order.paymentStatus]}</span>
                              <span aria-hidden="true">·</span>
                              <span>{SHIPMENT_STATUS_LABELS[order.shipmentStatus]}</span>
                            </div>
                            <p className="mt-1 truncate text-sm font-semibold text-[#0D0D0F]">
                              {order.itemSummary}
                            </p>
                          </div>

                          <div className="flex items-center gap-4 shrink-0">
                            <span className="font-mono text-sm font-medium tabular-nums text-[#0D0D0F]">
                              ${order.totalAmount}
                            </span>
                            <button
                              type="button"
                              onClick={() => void runLookup(order.orderId)}
                              className="min-h-[38px] rounded-lg border border-black/15 bg-white px-3.5 text-xs font-semibold text-[#0D0D0F] hover:bg-[#0D0D0F] hover:text-[#C8FF2E] transition-colors cursor-pointer"
                            >
                              Track
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
