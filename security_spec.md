# ProteinX Security Rules Specification

## Data Invariants

1. **Order Ownership & PII Isolation**: Every document in `/orders/{orderId}` contains customer PII (`customerName`, `customerEmail`, `shippingAddress`, `paymentRef`). It can only be created with `ownerId == request.auth.uid`, read/listed by its owner or a verified admin, and never read by anonymous or unrelated signed-in users.
2. **Atomic Tracking Projection**: Creating an order in `/orders/{orderId}` requires a matching non-PII document in `/tracking/{orderId}` to be created in the same atomic batch (`existsAfter` / `getAfter`). `/tracking/{orderId}` permits `get` by exact Order ID only and forbids `list` to prevent enumeration.
3. **Immutable Order Core**: `orderId`, `ownerId`, `totalAmount`, `itemCount`, `itemSummary`, `paymentMethod`, and `createdAt` cannot be modified after creation.
4. **Role & Admin Gate**: Only verified users (`request.auth.token.email_verified == true`) matching the configured merchant admin email (`accounts.whitefield@spreehotel.com`) or listed in `/admins/{uid}` can mark payments `verified`, advance `shipmentStatus`, list all orders, or edit `/settings/payment`.
5. **Terminal State Lock**: Once `shipmentStatus == 'delivered'`, non-admin users cannot update payment references on an order or tracking record.

## Dirty Dozen Adversarial Payloads

1. **Spoofed Owner ID**: Creating `/orders/PX-9001` with `ownerId` set to another user's UID -> DENIED.
2. **Self-Verified Payment on Create**: Creating `/orders/PX-9001` with `paymentStatus: "verified"` or `shipmentStatus: "shipped"` -> DENIED.
3. **Shadow Ghost Field**: Creating `/orders/PX-9001` with an extra field `isAdmin: true` -> DENIED.
4. **Missing Tracking Sync**: Creating `/orders/PX-9001` without writing `/tracking/PX-9001` in the same batch -> DENIED.
5. **ID Poisoning**: Reading/creating `/orders/` with a 150-character or punctuation-stuffed document ID -> DENIED.
6. **Unverified Admin Email Spoof**: Calling `/settings/payment` write with matching email string but `email_verified: false` -> DENIED.
7. **PII Cross-User Read**: Signed-in user B issuing `get` on user A's `/orders/PX-4821` -> DENIED.
8. **Blanket Order Scraping**: Non-admin user issuing unfiltered `list` on `/orders` -> DENIED.
9. **Tracking Enumeration**: Any user issuing `list` on `/tracking` -> DENIED.
10. **Price Tampering on Update**: Customer updating `totalAmount` from `64` to `1` on their own order -> DENIED.
11. **Post-Delivery Modification**: Customer modifying `paymentRef` after `shipmentStatus == "delivered"` -> DENIED.
12. **Client-Spoofed Timestamp**: Creating or updating an order with a fake `createdAt` / `updatedAt` != `request.time` -> DENIED.
