import { Check, Landmark, Loader2, PackageCheck, RefreshCw } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import {
  getPaymentSettings,
  listAllOrdersAdmin,
  savePaymentSettingsAdmin,
  updateOrderFulfillmentAdmin,
} from '../services/orderService';
import {
  formatTimestamp,
  LIMITS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  SHIPMENT_STEPS,
  type OrderRecord,
  type PaymentStatus,
  type ShipmentStatus,
} from '../types/orders';

export function MerchantConsole() {
  const [accountHolder, setAccountHolder] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [routingOrIfsc, setRoutingOrIfsc] = useState('');
  const [upiId, setUpiId] = useState('');
  const [instructions, setInstructions] = useState('');
  const [gatewayNote, setGatewayNote] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        paymentStatus: PaymentStatus;
        shipmentStatus: ShipmentStatus;
        estimatedDelivery: string;
        carrierNote: string;
      }
    >
  >({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const [settingsData, ordersData] = await Promise.all([
        getPaymentSettings(),
        listAllOrdersAdmin(),
      ]);

      if (settingsData) {
        setAccountHolder(settingsData.accountHolder);
        setBankName(settingsData.bankName);
        setAccountNumber(settingsData.accountNumber);
        setRoutingOrIfsc(settingsData.routingOrIfsc);
        setUpiId(settingsData.upiId);
        setInstructions(settingsData.instructions);
        setGatewayNote(settingsData.gatewayNote);
      }

      setOrders(ordersData);
      const nextDrafts: typeof drafts = {};
      for (const order of ordersData) {
        nextDrafts[order.orderId] = {
          paymentStatus: order.paymentStatus,
          shipmentStatus: order.shipmentStatus,
          estimatedDelivery: order.estimatedDelivery,
          carrierNote: order.carrierNote,
        };
      }
      setDrafts(nextDrafts);
    } catch (error) {
      setSettingsError(
        error instanceof Error ? error.message : 'Unable to load merchant orders right now.',
      );
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSettingsError(null);
    setSettingsMessage(null);
    setSavingSettings(true);
    try {
      await savePaymentSettingsAdmin({
        accountHolder,
        bankName,
        accountNumber,
        routingOrIfsc,
        upiId,
        instructions,
        gatewayNote,
      });
      setSettingsMessage('Payment instructions saved. Signed-in shoppers will see them at checkout.');
    } catch (error) {
      setSettingsError(
        error instanceof Error ? error.message : 'Could not save payment settings.',
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateOrder = async (orderId: string) => {
    const draft = drafts[orderId];
    if (!draft) return;
    setSavingOrderId(orderId);
    setOrderNotice(null);
    try {
      await updateOrderFulfillmentAdmin(orderId, draft);
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === orderId
            ? {
                ...o,
                paymentStatus: draft.paymentStatus,
                shipmentStatus: draft.shipmentStatus,
                estimatedDelivery: draft.estimatedDelivery,
                carrierNote: draft.carrierNote,
              }
            : o,
        ),
      );
      setOrderNotice(`Updated order ${orderId} and synced public tracking.`);
    } catch (error) {
      setSettingsError(
        error instanceof Error ? error.message : `Could not update ${orderId}.`,
      );
    } finally {
      setSavingOrderId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Bank Account Receiving Details Form */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#55555C]">
              <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Merchant Payout Configuration</span>
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold text-[#0D0D0F]">
              Receiving bank account & UPI instructions
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-[#55555C]">
              Enter the business account or merchant UPI ID where customers should transfer order
              totals. Never enter banking passwords, PINs, or secret API keys here.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="ms-holder"
              className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
            >
              Account holder / business name
            </label>
            <input
              id="ms-holder"
              type="text"
              maxLength={LIMITS.accountHolderMax}
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="ProteinX Nutrition LLC"
              className="min-h-[44px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3.5 text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="ms-bank"
              className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
            >
              Bank name
            </label>
            <input
              id="ms-bank"
              type="text"
              maxLength={LIMITS.bankNameMax}
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="e.g., HDFC Bank / Chase Business"
              className="min-h-[44px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3.5 text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="ms-account"
              className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
            >
              Receiving account number
            </label>
            <input
              id="ms-account"
              type="text"
              maxLength={LIMITS.accountNumberMax}
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Your business receiving account number"
              className="min-h-[44px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3.5 font-mono text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="ms-routing"
              className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
            >
              IFSC / Routing / SWIFT code
            </label>
            <input
              id="ms-routing"
              type="text"
              maxLength={LIMITS.routingOrIfscMax}
              value={routingOrIfsc}
              onChange={(e) => setRoutingOrIfsc(e.target.value)}
              placeholder="e.g., HDFC0001234 or 021000021"
              className="min-h-[44px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3.5 font-mono text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ms-upi" className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]">
              UPI ID / Instant transfer alias (optional)
            </label>
            <input
              id="ms-upi"
              type="text"
              maxLength={LIMITS.upiIdMax}
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="proteinx@okaxis"
              className="min-h-[44px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3.5 font-mono text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="ms-gateway"
              className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
            >
              Automated gateway note (optional)
            </label>
            <input
              id="ms-gateway"
              type="text"
              maxLength={LIMITS.gatewayNoteMax}
              value={gatewayNote}
              onChange={(e) => setGatewayNote(e.target.value)}
              placeholder="e.g., Stripe / Razorpay checkout coming soon"
              className="min-h-[44px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3.5 text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="ms-instructions"
              className="mb-1.5 block text-xs font-semibold text-[#0D0D0F]"
            >
              Buyer transfer instructions
            </label>
            <textarea
              id="ms-instructions"
              rows={2}
              maxLength={LIMITS.instructionsMax}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Include your Order ID in the transfer memo and submit the UTR/reference number after sending."
              className="w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3.5 py-2.5 text-sm text-[#0D0D0F] focus:border-[#0D0D0F] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0D0D0F] px-5 py-2.5 text-sm font-semibold text-[#C8FF2E] hover:bg-[#232328] disabled:opacity-60 cursor-pointer"
          >
            {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            <span>{savingSettings ? 'Saving...' : 'Save Payment Details'}</span>
          </button>

          {settingsMessage && (
            <span className="text-xs font-semibold text-[#0D0D0F]">{settingsMessage}</span>
          )}
          {settingsError && (
            <span role="alert" className="text-xs font-semibold text-[#B42318]">
              {settingsError}
            </span>
          )}
        </div>
      </form>

      {/* Order Payment Verification & Shipping Queue */}
      <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[#55555C]">
              <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Order Verification & Fulfillment</span>
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-[#0D0D0F]">
              Verify bank transfers & ship orders
            </h3>
          </div>

          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loadingOrders}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-black/12 px-4 py-2 text-xs font-semibold text-[#0D0D0F] hover:bg-black/5 cursor-pointer shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
            <span>Refresh Queue</span>
          </button>
        </div>

        {orderNotice && (
          <p className="mt-4 rounded-lg bg-[#EAEAE5] px-4 py-2.5 text-xs font-semibold text-[#0D0D0F]">
            {orderNotice}
          </p>
        )}

        {loadingOrders && orders.length === 0 ? (
          <div className="mt-8 flex items-center gap-2 text-sm text-[#55555C]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading orders...</span>
          </div>
        ) : orders.length === 0 ? (
          <p className="mt-6 text-sm text-[#55555C]">
            No customer orders have been placed yet. Place a test order from the shopping bag to
            verify your end-to-end payment and tracking flow.
          </p>
        ) : (
          <div className="mt-6 divide-y divide-black/10">
            {orders.map((order) => {
              const draft = drafts[order.orderId] ?? {
                paymentStatus: order.paymentStatus,
                shipmentStatus: order.shipmentStatus,
                estimatedDelivery: order.estimatedDelivery,
                carrierNote: order.carrierNote,
              };
              const isSaving = savingOrderId === order.orderId;

              return (
                <div key={order.orderId} className="py-6 first:pt-2 last:pb-0">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#55555C]">
                        <span className="font-medium text-[#0D0D0F]">{order.orderId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatTimestamp(order.createdAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
                      </div>
                      <h4 className="mt-1 font-display text-base font-bold text-[#0D0D0F]">
                        {order.customerName} — ${order.totalAmount}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#55555C]">
                        {order.customerEmail} · {order.shippingAddress}
                      </p>
                      <p className="mt-1 text-xs text-[#0D0D0F]">{order.itemSummary}</p>
                      <p className="mt-1 font-mono text-xs text-[#55555C]">
                        Transfer Ref:{' '}
                        <span className="text-[#0D0D0F]">
                          {order.paymentRef || 'Not submitted yet'}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#55555C]">
                        Payment Status
                      </label>
                      <select
                        value={draft.paymentStatus}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [order.orderId]: {
                              ...draft,
                              paymentStatus: e.target.value as PaymentStatus,
                            },
                          }))
                        }
                        className="min-h-[40px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3 text-xs font-semibold text-[#0D0D0F]"
                      >
                        {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map((status) => (
                          <option key={status} value={status}>
                            {PAYMENT_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#55555C]">
                        Shipment Stage
                      </label>
                      <select
                        value={draft.shipmentStatus}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [order.orderId]: {
                              ...draft,
                              shipmentStatus: e.target.value as ShipmentStatus,
                            },
                          }))
                        }
                        className="min-h-[40px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3 text-xs font-semibold text-[#0D0D0F]"
                      >
                        {SHIPMENT_STEPS.map((step) => (
                          <option key={step.id} value={step.id}>
                            {step.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#55555C]">
                        ETA Window
                      </label>
                      <input
                        type="text"
                        maxLength={LIMITS.estimatedDeliveryMax}
                        value={draft.estimatedDelivery}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [order.orderId]: { ...draft, estimatedDelivery: e.target.value },
                          }))
                        }
                        className="min-h-[40px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3 text-xs text-[#0D0D0F]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#55555C]">
                        Carrier / Status Note
                      </label>
                      <input
                        type="text"
                        maxLength={LIMITS.carrierNoteMax}
                        value={draft.carrierNote}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [order.orderId]: { ...draft, carrierNote: e.target.value },
                          }))
                        }
                        className="min-h-[40px] w-full rounded-lg border border-black/15 bg-[#F4F4F1] px-3 text-xs text-[#0D0D0F]"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => void handleUpdateOrder(order.orderId)}
                      className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#C8FF2E] px-4 py-2 text-xs font-semibold text-[#0D0D0F] hover:bg-[#B8F21D] disabled:opacity-60 cursor-pointer"
                    >
                      {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>{isSaving ? 'Updating...' : 'Save & Sync Tracking'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
