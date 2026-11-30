# SECURITY.md — Banglar Rajniti Security Policies & Controls

## 1. Authentication & Session Management
- Password hashing using bcrypt with work factor 10 or Argon2.
- Session tokens stored exclusively in `HttpOnly`, `SameSite=Lax` (or `Strict`), `Secure` cookies.
- Absolute session timeout (7 days) with sliding idle expiration and revocation on password change.

## 2. Authorization & Least Privilege
- Every API route and Server Action validates the authenticated user role and desk permissions.
- Editors cannot modify stories in desks they are not assigned to unless they possess Super Admin or Managing Editor privileges.
- Reporters cannot publish or approve articles under any circumstances.
- Direct object reference (IDOR) protection: ownership and desk assignment verified on every mutating query.

## 3. Input Validation & Content Sanitization
- All incoming payload validated against strict Zod schemas.
- Rich-text editor body content is sanitized with server-side cleaning before storage and client rendering.
- Slugs are sanitized to ASCII lowercase alphanumerics with regex guarding against directory traversal or injection.

## 4. Media & Upload Security
- Client mime-type claims are rejected if they do not match server-side magic number / extension inspection.
- Files renamed to cryptographically random UUIDs; executables (`.html`, `.svg` with scripts, `.js`, `.sh`, `.php`) are blocked.
- Storage served with `X-Content-Type-Options: nosniff`.

## 5. Public Search & Draft Privacy
- Drafts, revisions, scheduled articles, and internal comments are strictly partitioned from public queries.
- Public search executes `WHERE status = 'PUBLISHED' AND publishedAt <= NOW()`.

