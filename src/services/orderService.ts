import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  LIMITS,
  ORDER_ID_PATTERN,
  type OrderRecord,
  type PaymentMethod,
  type PaymentSettings,
  type PaymentStatus,
  type ShipmentStatus,
  type TrackingRecord,
} from '../types/orders';

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  itemSummary: string;
  itemCount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentRef: string;
}

export function generateOrderId(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix = chars[Math.floor(Math.random() * chars.length)];
  return `PX-${digits}${suffix}`;
}

export function normalizeOrderId(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
}

export function estimateDeliveryWindow(): string {
  const start = new Date();
  start.setDate(start.getDate() + 3);
  const end = new Date();
  end.setDate(end.getDate() + 5);
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmt(start)} – ${fmt(end)}`;
}

export async function createOrderWithTracking(input: CreateOrderInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with Google before placing your order.');
  }

  const orderId = generateOrderId();
  const cleanRef = input.paymentRef.trim().slice(0, LIMITS.paymentRefMax);
  const hasRef = cleanRef.length >= 4;

  const initialPaymentStatus: PaymentStatus =
    input.paymentMethod === 'card_preview'
      ? 'pending_verification'
      : hasRef
        ? 'pending_verification'
        : 'awaiting_payment';

  const initialShipmentStatus: ShipmentStatus =
    initialPaymentStatus === 'pending_verification' ? 'payment_verification' : 'placed';

  const carrierNote =
    initialPaymentStatus === 'pending_verification'
      ? 'Transfer reference received. Awaiting merchant bank confirmation.'
      : 'Complete your bank transfer and enter your reference ID in Track Order.';

  const estimatedDelivery = estimateDeliveryWindow();
  const summary = input.itemSummary.trim().slice(0, LIMITS.itemSummaryMax);
  const safeCount = Math.max(1, Math.min(100, Math.round(input.itemCount)));
  const safeTotal = Math.max(1, Math.min(100000, Number(input.totalAmount.toFixed(2))));

  const batch = writeBatch(db);
  const orderRef = doc(db, 'orders', orderId);
  const trackingRef = doc(db, 'tracking', orderId);

  batch.set(orderRef, {
    orderId,
    ownerId: uid,
    customerName: input.customerName.trim().slice(0, LIMITS.customerNameMax),
    customerEmail: input.customerEmail.trim().slice(0, LIMITS.customerEmailMax),
    shippingAddress: input.shippingAddress.trim().slice(0, LIMITS.shippingAddressMax),
    itemSummary: summary,
    itemCount: safeCount,
    totalAmount: safeTotal,
    paymentMethod: input.paymentMethod,
    paymentRef: cleanRef,
    paymentStatus: initialPaymentStatus,
    shipmentStatus: initialShipmentStatus,
    estimatedDelivery,
    carrierNote,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(trackingRef, {
    orderId,
    itemSummary: summary,
    itemCount: safeCount,
    totalAmount: safeTotal,
    paymentMethod: input.paymentMethod,
    paymentStatus: initialPaymentStatus,
    shipmentStatus: initialShipmentStatus,
    estimatedDelivery,
    carrierNote,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }
}

export async function submitPaymentReference(
  orderId: string,
  paymentRef: string,
): Promise<void> {
  const cleanId = normalizeOrderId(orderId);
  const cleanRef = paymentRef.trim().slice(0, LIMITS.paymentRefMax);
  if (!ORDER_ID_PATTERN.test(cleanId) || cleanRef.length < 4) {
    throw new Error('Enter a valid bank transfer / UTR reference (at least 4 characters).');
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', cleanId), {
    paymentRef: cleanRef,
    paymentStatus: 'pending_verification',
    shipmentStatus: 'payment_verification',
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'tracking', cleanId), {
    paymentStatus: 'pending_verification',
    shipmentStatus: 'payment_verification',
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${cleanId}`);
  }
}

export async function getTrackingById(rawOrderId: string): Promise<TrackingRecord | null> {
  const cleanId = normalizeOrderId(rawOrderId);
  if (cleanId.length < LIMITS.orderIdMin || cleanId.length > LIMITS.orderIdMax || !ORDER_ID_PATTERN.test(cleanId)) {
    return null;
  }
  const path = `tracking/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'tracking', cleanId));
    if (!snap.exists()) return null;
    return snap.data() as TrackingRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getOrderById(rawOrderId: string): Promise<OrderRecord | null> {
  const cleanId = normalizeOrderId(rawOrderId);
  if (!auth.currentUser?.uid) return null;
  if (cleanId.length < LIMITS.orderIdMin || cleanId.length > LIMITS.orderIdMax || !ORDER_ID_PATTERN.test(cleanId)) {
    return null;
  }
  const path = `orders/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'orders', cleanId));
    if (!snap.exists()) return null;
    return snap.data() as OrderRecord;
  } catch {
    return null;
  }
}

export async function listUserOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    // Fallback without orderBy in case composite index is still initializing
    try {
      const qFallback = query(collection(db, path), where('ownerId', '==', uid), limit(25));
      const snapshot = await getDocs(qFallback);
      return snapshot.docs
        .map((d) => d.data() as OrderRecord)
        .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
    } catch {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
}

export async function listAllOrdersAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderFulfillmentAdmin(
  orderId: string,
  updates: {
    paymentStatus: PaymentStatus;
    shipmentStatus: ShipmentStatus;
    estimatedDelivery: string;
    carrierNote: string;
  },
): Promise<void> {
  const cleanId = normalizeOrderId(orderId);
  const payload = {
    paymentStatus: updates.paymentStatus,
    shipmentStatus: updates.shipmentStatus,
    estimatedDelivery: updates.estimatedDelivery.trim().slice(0, LIMITS.estimatedDeliveryMax),
    carrierNote: updates.carrierNote.trim().slice(0, LIMITS.carrierNoteMax),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', cleanId), payload);
  batch.update(doc(db, 'tracking', cleanId), payload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${cleanId}`);
  }
}

export async function getPaymentSettings(): Promise<PaymentSettings | null> {
  if (!auth.currentUser?.uid) return null;
  const path = 'settings/payment';
  try {
    const snap = await getDoc(doc(db, 'settings', 'payment'));
    if (!snap.exists()) return null;
    return snap.data() as PaymentSettings;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePaymentSettingsAdmin(input: {
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  routingOrIfsc: string;
  upiId: string;
  instructions: string;
  gatewayNote: string;
}): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Admin sign-in required.');
  }

  const cleanHolder = input.accountHolder.trim().slice(0, LIMITS.accountHolderMax);
  const cleanBank = input.bankName.trim().slice(0, LIMITS.bankNameMax);
  const cleanAccount = input.accountNumber.trim().slice(0, LIMITS.accountNumberMax);
  const cleanRouting = input.routingOrIfsc.trim().slice(0, LIMITS.routingOrIfscMax);
  const cleanUpi = input.upiId.trim().slice(0, LIMITS.upiIdMax);
  const configured = Boolean((cleanBank && cleanAccount) || cleanUpi);

  try {
    await setDoc(doc(db, 'settings', 'payment'), {
      accountHolder: cleanHolder,
      bankName: cleanBank,
      accountNumber: cleanAccount,
      routingOrIfsc: cleanRouting,
      upiId: cleanUpi,
      instructions: input.instructions.trim().slice(0, LIMITS.instructionsMax),
      gatewayNote: input.gatewayNote.trim().slice(0, LIMITS.gatewayNoteMax),
      configured,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/payment');
  }
}
