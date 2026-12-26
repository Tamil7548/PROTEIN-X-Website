import type { Timestamp } from 'firebase/firestore';

export type PaymentMethod = 'bank_transfer' | 'upi' | 'card_preview';

export type PaymentStatus =
  | 'awaiting_payment'
  | 'pending_verification'
  | 'verified'
  | 'issue_flagged';

export type ShipmentStatus =
  | 'placed'
  | 'payment_verification'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered';

export interface OrderRecord {
  orderId: string;
  ownerId: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  itemSummary: string;
  itemCount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentRef: string;
  paymentStatus: PaymentStatus;
  shipmentStatus: ShipmentStatus;
  estimatedDelivery: string;
  carrierNote: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface TrackingRecord {
  orderId: string;
  itemSummary: string;
  itemCount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  shipmentStatus: ShipmentStatus;
  estimatedDelivery: string;
  carrierNote: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PaymentSettings {
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  routingOrIfsc: string;
  upiId: string;
  instructions: string;
  gatewayNote: string;
  configured: boolean;
  updatedAt: Timestamp | null;
  updatedBy: string;
}

// Validation constants synced verbatim with firebase-blueprint.json
export const ORDER_ID_PATTERN = /^[A-Z0-9-]+$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LIMITS = {
  orderIdMin: 4,
  orderIdMax: 32,
  customerNameMin: 2,
  customerNameMax: 100,
  customerEmailMax: 160,
  shippingAddressMin: 6,
  shippingAddressMax: 300,
  itemSummaryMax: 500,
  paymentRefMax: 80,
  estimatedDeliveryMax: 60,
  carrierNoteMax: 240,
  accountHolderMax: 120,
  bankNameMax: 120,
  accountNumberMax: 60,
  routingOrIfscMax: 40,
  upiIdMax: 100,
  instructionsMax: 500,
  gatewayNoteMax: 300,
} as const;

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: 'Direct Bank Transfer',
  upi: 'UPI / Instant Bank Alias',
  card_preview: 'Gateway Checkout (Preview)',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  awaiting_payment: 'Awaiting Payment',
  pending_verification: 'Pending Bank Verification',
  verified: 'Payment Verified',
  issue_flagged: 'Reference Needs Review',
};

export const SHIPMENT_STEPS: { id: ShipmentStatus; label: string; detail: string }[] = [
  { id: 'placed', label: 'Order Placed', detail: 'Order logged in ProteinX queue.' },
  {
    id: 'payment_verification',
    label: 'Payment Verification',
    detail: 'Checking bank transfer / reference.',
  },
  { id: 'packed', label: 'Packed & Ready', detail: 'Sealed in recyclable ProteinX crate.' },
  { id: 'shipped', label: 'Shipped', detail: 'Handed off to courier hub.' },
  { id: 'out_for_delivery', label: 'Out for Delivery', detail: 'On the final local route.' },
  { id: 'delivered', label: 'Delivered', detail: 'Dropped off at your door.' },
];

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  placed: 'Order Placed',
  payment_verification: 'Payment Verification',
  packed: 'Packed & Ready',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
};

export function getShipmentStepIndex(status: ShipmentStatus): number {
  const index = SHIPMENT_STEPS.findIndex((step) => step.id === status);
  return index >= 0 ? index : 0;
}

export function formatTimestamp(ts: Timestamp | null | undefined): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  return ts.toDate().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
