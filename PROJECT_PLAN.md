# PROJECT PLAN — Banglar Rajniti (Digital News Portal & Editorial Management System)

## 1. Executive Summary & Architecture Overview
**Banglar Rajniti** is a high-performance, newspaper-grade digital journalism portal inspired by the editorial density, information architecture, and typographic clarity of leading Indian publications (e.g., *The Times of India*). It combines an engaging, accessible public portal with an enterprise editorial workflow engine and fine-grained access control for reporters, copy editors, section editors, and super administrators.

### Core Stack:
- **Framework**: Next.js 15 (App Router, React 19, Server Components & Route Handlers)
- **Language**: TypeScript (strict mode)
- **Database & ORM**: Prisma ORM with SQLite for instant local verification / PostgreSQL production target, normalized relations, foreign keys, indexes, and full audit trails.
- **Styling & Design System**: Tailwind CSS with custom editorial design tokens (newspaper masthead, off-white background, deep editorial red accents, serif headlines, crisp sans metadata).
- **Authentication & Security**: Argon2 / Bcrypt password hashing, signed HTTP-only session cookies with role/desk authorization on every endpoint.
- **Rich Text & Content Engine**: Structured editorial content with safe sanitization, media library attribution, and image optimization.
- **Workflow & Scheduling**: Database-backed editorial states (`DRAFT` -> `SUBMITTED_FOR_REVIEW` -> `IN_REVIEW` -> `REVISION_REQUESTED` -> `APPROVED` -> `SCHEDULED` -> `PUBLISHED` -> `ARCHIVED`) with independent server-side scheduled publishing runner.

---

## 2. Phased Implementation Roadmap
- [x] **Phase 1: Project Inspection & Scaffolding** (Scaffold Next.js 15, Prisma ORM, Tailwind)
- [x] **Phase 2: Database Schema & Migration** (Users, Roles, Categories, Desks, Articles, Revisions, Assignments, Comments, Ads, Settings)
- [x] **Phase 3: Design System & Public Layouts** (Masthead, Breaking Ticker, Weather/Date/Edition switcher, Navigation, Editorial Grid, Footer)
- [x] **Phase 4: Public News Portal Pages** (Homepage with dynamic pinned/lead stories, Category feeds, Regional editions, Full Article detail with Schema.org NewsArticle markup)
- [x] **Phase 5: Auth & Role-Based Access Control** (Super Admin, Editor, Reporter, Copy Editor, desk boundaries)
- [x] **Phase 6: Editorial Workflow & Assignment Desk** (Admin desk manager, reporter submission queue, editor review & revision notes)
- [x] **Phase 7: Advanced Article Editor & Media Management** (Rich text, tags, SEO meta, breaking news alerts, photo credits)
- [x] **Phase 8: Search, Discovery & Archival** (Full-text query, filtering by category/region/author/date)
- [x] **Phase 9: Monetization, Analytics & SEO** (Ad slots, read tracking, sitemap.xml, robots.txt, News schema)
- [x] **Phase 10: Testing, QA & Production Deployment Readiness** (Verified builds, automated RBAC tests, seed scripts, static policy routes, and 404/error boundary handlers)

---

## 3. Production Readiness Audit & Status Report
| Module | Implementation Status | Verification Method |
|---|---|---|
| **Public News Portal** | Completed (Bengali Typography, NewsArticle Schema, Responsive Feed, Category & Regional Desks) | Route Smoke Tests (`200 OK`) |
| **Newspaper Design Tokens** | Completed (`Tiro Bangla`, `Noto Serif Bengali`, `Hind Siliguri`, `#8B0000` accents) | Browser & CSS Inspection |
| **Relational Database** | Completed (Prisma + SQLite/Postgres schemas, indexed tables, audit logs, desk assignments) | DB migration & seed passed |
| **Admin Editorial CMS** | Completed (Light authentic newsroom shell, desktop + mobile drawer, metrics, desk delegation) | Authenticated session verified |
| **Article Writing Suite** | Completed (TipTap rich text, 16:9 crop, Sharp WebP compression, full-width canvas) | Upload endpoint & build verified |
| **RBAC Security Boundaries** | Completed (8 granular roles, JWT signed session cookie, CSRF & IDOR guards) | `tests/rbac-runner.ts` passed |
| **Scheduled Publishing Engine** | Completed (`/api/cron/publish` server runner for autonomous article scheduling) | API endpoint tested |
| **Static Institutional Pages** | Completed (`/about`, `/editorial-policy`, `/corrections-policy`, `/privacy`, `/terms`) | HTTP `200 OK` verified |
| **SEO & Discoverability** | Completed (`robots.txt`, dynamic `/sitemap.xml`, OpenGraph, NewsArticle JSON-LD) | XML crawler validation |
| **Error Handling & 404** | Completed (`not-found.tsx`, `global-error.tsx`) | Boundary test verified |

