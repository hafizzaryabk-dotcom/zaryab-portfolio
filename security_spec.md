# Security Specification — Client Inquiries (`inquiries`)

## 1. Data Invariants
1. Every document in `/inquiries/{inquiryId}` must have an ID matching `^[a-zA-Z0-9_\-]+$` (1–128 characters).
2. Unauthenticated visitors may **only** `create` inquiries with `status == 'new'`, `source == 'portfolio'`, valid field types/sizes, allowed `service` enum, and server-side timestamps (`createdAt == request.time`, `updatedAt == request.time`).
3. No shadow fields or `adminNotes` may be injected on `create`.
4. Personally Identifiable Information (`name`, `email`, `phone`, `message`) is strictly isolated: `get`, `list`, `update`, and `delete` are permitted **only** when `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'hafizzaryabk@gmail.com'`.
5. Admin updates may only mutate `status`, `adminNotes`, and `updatedAt` (set to `request.time`). Client-submitted fields (`name`, `email`, `phone`, `service`, `message`, `source`, `createdAt`) are immutable.

## 2. The "Dirty Dozen" Rejected Payloads
1. **Unauthenticated read/list**: `GET /inquiries` or `GET /inquiries/abc123` without auth -> `PERMISSION_DENIED`.
2. **Non-admin signed-in read**: `GET /inquiries` as `other@example.com` -> `PERMISSION_DENIED`.
3. **Email spoofing (unverified admin email)**: `GET /inquiries` with `email: 'hafizzaryabk@gmail.com', email_verified: false` -> `PERMISSION_DENIED`.
4. **Shadow field on create**: `{ ..., "isAdmin": true }` -> `PERMISSION_DENIED`.
5. **Admin notes injection on create**: `{ ..., "adminNotes": "spoofed" }` -> `PERMISSION_DENIED`.
6. **Status shortcutting on create**: `{ ..., "status": "replied" }` -> `PERMISSION_DENIED`.
7. **Forged client timestamp on create**: `{ ..., "createdAt": "2020-01-01T00:00:00Z" }` -> `PERMISSION_DENIED`.
8. **Invalid service category**: `{ ..., "service": "Arbitrary Value" }` -> `PERMISSION_DENIED`.
9. **Resource poisoning (oversized ID)**: `CREATE /inquiries/<200-char-id>` -> `PERMISSION_DENIED`.
10. **Resource poisoning (oversized message)**: `{ ..., "message": "<5000 chars>" }` -> `PERMISSION_DENIED`.
11. **Malformed email**: `{ ..., "email": "not-an-email" }` -> `PERMISSION_DENIED`.
12. **Admin mutation of immutable client data**: `UPDATE` changing `email` or `message` or `createdAt` -> `PERMISSION_DENIED`.
