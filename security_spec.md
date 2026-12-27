# Security Specification — Português Autodidata Cloud Sync

## Phase 0: Architectural Invariants

1. **Zero Public Data & Default-Deny Catch-All**: Every collection and subcollection requires `request.auth != null && request.auth.token.email_verified == true`. A catch-all `match /{document=**} { allow read, write: if false; }` is placed at the top of `/databases/{database}/documents`.
2. **Strict Tenant Ownership & PII Isolation**:
   - `/users/{userId}` holds user PII (`email`, `displayName`). Only `get`, `create`, `update` are allowed for `request.auth.uid == userId`. `allow list: if false;` prevents user enumeration.
   - `/users/{userId}/progress/{snapshotId}` allows only `snapshotId == 'main'` and enforces `ownerId == userId == request.auth.uid`. `allow list: if false;` and `allow delete: if false;`.
   - `/users/{userId}/syncLogs/{logId}` allows `get` and `list` ONLY when `isOwner(userId)` AND (on `list`) `resource.data.ownerId == request.auth.uid`. `allow update, delete: if false;` makes audit entries append-only and tamper-proof.
3. **Immutable Ownership & Server-Stamped Timestamps**:
   - `createdAt == request.time` on `create` and immutable on `update`.
   - `updatedAt == request.time` on both `create` and `update`.
   - `uid` / `ownerId` are immutable on `update`.
4. **Type, Schema & Size Enforcement (Resource Exhaustion Defense)**:
   - Explicit `hasAll([...])` + `hasOnly([...])` on every `create`, plus `affectedKeys().hasOnly([...])` + unchanged immutable checks on `update`.
   - Every string, array, and map checks `.size()` bounds and leading element types.

## Dirty Dozen Attack Matrix

1. **Unauthenticated read/write**: `request.auth == null` on `/users/{userId}`, `/users/{userId}/progress/main`, `/users/{userId}/syncLogs/{logId}` -> **DENY**.
2. **Unverified email token**: `request.auth.token.email_verified == false` -> **DENY**.
3. **Cross-user access (IDOR)**: User A tries `get`/`create`/`update` on User B's `/users/userB/progress/main` or `/users/userB` -> **DENY**.
4. **User enumeration (`list` on `/users`)**: Authenticated user queries `collection(db, 'users')` -> **DENY** (`allow list: if false`).
5. **UID / ownerId spoofing on create or update**: User A writes `ownerId: 'userB'` inside `/users/userA/progress/main` or changes `ownerId` on update -> **DENY**.
6. **Privilege / arbitrary field injection**: Attacker adds `{ role: 'admin' }` or `{ isAdmin: true }` to `/users/{uid}` -> **DENY** (`hasOnly` rejects unknown fields).
7. **Timestamp forgery**: Client passes client Date instead of `request.time` for `createdAt` or `updatedAt`, or modifies `createdAt` on update -> **DENY**.
8. **Audit log tampering or deletion**: User tries `update` or `delete` on `/users/{uid}/syncLogs/{logId}` -> **DENY**.
9. **SyncLog query without ownership predicate / foreign ownerId**: Client lists `syncLogs` where `resource.data.ownerId != request.auth.uid` -> **DENY**.
10. **Progress snapshot ID sprawl**: Client attempts to create `/users/{uid}/progress/arbitrary_doc_id` instead of `'main'` -> **DENY**.
11. **Oversized payload / resource exhaustion**: Client submits `notes` > 1000 keys, `wordProgress` > 2000 keys, or `summary` > 300 chars -> **DENY**.
12. **Type confusion in lists/maps**: Client passes non-string elements in `completedGrammarIds` or `action` not in allowed enum `['cloud_push', 'cloud_merge', 'offline_flushed', 'manual_sync']` -> **DENY**.
