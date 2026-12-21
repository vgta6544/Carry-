# ARZO Security Specification

## Data Invariants
1. Only authorized administrators (`admins/{uid}` document, provisioned admin UID for `arzo123@gmail.com`, or verified bootstrap admin email) can create, edit, or delete catalog `products`, `collections`, `banners`, `settings`, or `admins`.
2. Shoppers may read active storefront catalog data (`products`, `collections`, `banners`, `settings/store`), never private PII collections.
3. Orders contain PII (`customerEmail`, `customerPhone`, `shippingAddress`). Read/list access is strictly limited to the order's owning authenticated user (`resource.data.userId == request.auth.uid`) or an admin.
4. Customer messages and newsletter subscribers contain PII. Read/list/update/delete access is strictly restricted to admins.
5. All document IDs match `^[a-zA-Z0-9_\-]+$` and are at most 128 characters.
6. All string fields enforce explicit `.size()` bounds; all array fields (`images`, `colors`, `sizes`, `items`) enforce bounded `.size()` limits and type checks.
7. All `create` operations enforce `createdAt == request.time` and initial workflow statuses (`status == 'pending'` for orders, `status == 'new'` for messages).
8. All `update` operations wrap rules with `isValid[Entity](incoming())`, enforce `affectedKeys().hasOnly(...)`, preserve immutable fields (`id`, `createdAt`, `userId`), and require `updatedAt == request.time`.

## The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Product Creation**: Anonymous client attempts `POST /products/hack-1`.
2. **Shadow Field Injection on Order**: Shopper adds `"isAdmin": true` or `"discount": 999` to `/orders/{id}`.
3. **Price/Status Shortcutting on Order Create**: Shopper sets `status: "delivered"` instead of `"pending"`.
4. **Spoofed User ID on Order Create**: Signed-in user A creates an order with `userId: "user-B"`.
5. **Unverified Admin Email Spoof**: User with `email: "vgta6544@gmail.com"` and `email_verified: false` tries to delete a product.
6. **Self-Assigned Admin Escalation**: Non-admin user tries to write `/admins/{theirUid}`.
7. **PII Scraping on Orders List**: Non-admin shopper executes `getDocs(collection(db, 'orders'))` without matching `userId`.
8. **PII Read on Messages**: Signed-in non-admin attempts `getDoc(doc(db, 'messages', 'msg-1'))`.
9. **Resource Poisoning via Oversized ID**: Client submits a document ID > 128 chars or containing invalid symbols.
10. **Value Poisoning on Update**: Admin or user tries to update `stock` to a negative number or `name` to a 5,000-character string.
11. **Unbounded Array Injection**: Payload includes 50 URLs in `product.images` or 100 items in `order.items`.
12. **Client-Forged Timestamp**: Payload supplies a past ISO/Timestamp value instead of `serverTimestamp()`.
