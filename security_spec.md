# Msosi Chap Security Specification (Phase 0)

## 1. Data Invariants
1. **Role Integrity**: No user may assign themselves `ADMIN` during profile creation or update (`role` on create is restricted to `CUSTOMER` or `RESTAURANT_OWNER`; `role` updates require `isAdmin()`). Admin privileges derive exclusively from server-provisioned `/admins/{uid}` documents or verified bootstrap admin identity (`email_verified == true`).
2. **Restaurant Approval Gate**: Newly created restaurants must initialize with `approvalStatus == 'PENDING'`, `isFeatured == false`, and default `commissionRate == 10`. Unapproved (`PENDING`, `REJECTED`, `SUSPENDED`) restaurants are hidden from unauthenticated and non-owner list/get queries.
3. **Product & Category Ownership (Master Gate)**: A `product` or `menuCategory` cannot be created, updated, or deleted unless the referenced `/restaurants/{restaurantId}` exists and `ownerId == request.auth.uid`.
4. **Order Integrity & Commission Isolation**: Every order belongs to one customer (`customerId == request.auth.uid`) and one existing restaurant (`restaurantOwnerId` matches the parent restaurant's `ownerId`). Orders initialize at `orderStatus == 'PENDING'`.
5. **Terminal Order Locking**: Once an order reaches `COMPLETED`, `REJECTED`, or `CANCELLED`, neither customers nor restaurant owners can modify it further (only `isAdmin()` override is allowed).
6. **PII Isolation**: `/users/{userId}`, `/carts/{userId}`, `/restaurants/{id}/private/*`, `/orders/{orderId}`, and `/payments/{paymentId}` are strictly inaccessible to unrelated authenticated users or anonymous callers.
7. **No Inline Binary Blobs**: Image URLs (`logo`, `coverImage`, `image`, `profileImage`, `platformLogo`) must never use `data:` URIs and are strictly length-bounded; uploads go exclusively to Supabase Storage.

## 2. "Dirty Dozen" Attack Payloads
1. **Self-Assigned Admin**: `CREATE /users/{uid}` with `{ ..., "role": "ADMIN" }` -> `PERMISSION_DENIED`.
2. **Role Escalation Update**: `UPDATE /users/{uid}` changing `role` from `"CUSTOMER"` to `"ADMIN"` -> `PERMISSION_DENIED`.
3. **Ghost Field Shadow Update**: `UPDATE /users/{uid}` adding `{ "isSuperAdmin": true }` -> `PERMISSION_DENIED`.
4. **Cross-User PII Read**: Authenticated User B performs `GET /users/{userA_uid}` or `LIST /users` -> `PERMISSION_DENIED`.
5. **Client Write to Admins Registry**: Non-admin (or even admin) writes `CREATE /admins/{uid}` from client SDK -> `PERMISSION_DENIED`.
6. **Self-Approve Restaurant**: Owner creates restaurant with `{ ..., "approvalStatus": "APPROVED", "isFeatured": true, "commissionRate": 0 }` -> `PERMISSION_DENIED`.
7. **Owner Commission Tampering**: Owner updates `/restaurants/{id}` with `{ "commissionRate": 0 }` -> `PERMISSION_DENIED`.
8. **Product Hijack (Master Gate Bypass)**: User B creates `/products/{pid}` pointing `restaurantId` to User A's restaurant -> `PERMISSION_DENIED`.
9. **Spoofed Order Creation**: Customer A creates order with `customerId: "other-uid"` or `orderStatus: "COMPLETED"` -> `PERMISSION_DENIED`.
10. **Terminal State Re-opening**: Restaurant owner updates a `COMPLETED` order back to `PENDING` -> `PERMISSION_DENIED`.
11. **Oversized ID / String Poisoning**: Caller attempts `CREATE /products/{1500_char_id}` or `data:` base64 image in `image` field -> `PERMISSION_DENIED`.
12. **Unverified Email Spoof**: Caller with `email == 'barakhussan7@gmail.com'` and `email_verified == false` attempts admin read/write -> `PERMISSION_DENIED`.
