# ARCHITECTURE.md — Banglar Rajniti System Architecture

## 1. System Components
```
[ Browser / Public Readers ]       [ Staff (Reporters, Editors, Admins) ]
           │                                          │
           ▼                                          ▼
   [ Next.js 15 App Router ]                [ Next.js 15 Admin Portal ]
           │                                          │
           │ (Server Components, SEO, RSS, Meta)      │ (Role & Desk RBAC, Server Actions)
           ▼                                          ▼
   ┌────────────────────────────────────────────────────────┐
   │                  Next.js Unified API                   │
   │  - Auth & Session Verification (HTTP-only JWT / Cookie)│
   │  - Editorial Transition State Machine                  │
   │  - Assignment & Permissions Enforcement               │
   │  - Public Query Engine (Categories, Editions, Search)  │
   │  - Media Upload & Validation Sanitizer                 │
   │  - Automated Cron / Runner for Scheduled Stories       │
   └────────────────────────────────────────────────────────┘
                              │
                              ▼
                   [ Prisma ORM Client ]
                              │
                              ▼
            [ Relational Database (SQLite / Postgres) ]
```

## 2. Security Boundaries & Authorization
- **Public Routes**: Read-only queries filtered strictly to `status = 'PUBLISHED'` and `publishedAt <= NOW()`.
- **Editorial Routes**: Protected by session token validation with lookup against user active status and assigned role permissions.
- **Resource-level Access Control (ABAC/RBAC)**:
  - Super Admin: Full system control across all desks, users, categories, and settings.
  - Section Editor: Can view and edit stories in assigned categories/desks; can approve and return stories.
  - Reporter: Can only create drafts and view/edit stories they have authored or were assigned. Cannot publish directly.
- **XSS & Content Safety**: Rich-text HTML content is sanitized using strict server-side DOMPurify/heuristics before saving and rendering.

## 3. Storage & Media
- Image uploads are validated on the server for mime-types (JPEG, PNG, WebP, AVIF) and size constraints (max 5MB).
- Stored with randomized UUID safe filenames under public/uploads or cloud storage adapter.

