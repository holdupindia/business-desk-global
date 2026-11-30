# TESTING.md — Testing and Quality Assurance Strategy

## 1. Unit Testing
- Schema validation test suites (Zod schemas for article creation, user management, desk assignments).
- Editorial state machine transition tests:
  - Verify invalid transitions (e.g., `DRAFT` directly to `PUBLISHED` by Reporter fails).
  - Verify valid transitions (`SUBMITTED_FOR_REVIEW` -> `IN_REVIEW` -> `APPROVED` -> `PUBLISHED`).
- Slug generation and collision resolution tests.
- Date calculation and scheduled publication cron evaluation tests.

## 2. Integration & Security Testing
- Route authorization tests:
  - Anonymous user attempting to POST `/api/admin/articles` returns 401 Unauthorized.
  - Reporter user attempting to approve/publish returns 403 Forbidden.
  - Section editor attempting to access unauthorized category drafts returns 403 Forbidden.
- Public search leak verification:
  - Ensure drafted or pending articles never appear in search results, RSS feeds, or sitemaps.

## 3. Responsive & Accessibility Testing
- Mobile viewports: 320px, 360px, 390px, 430px.
- Tablet viewports: 768px, 1024px.
- Desktop viewports: 1280px, 1440px+.
- Verification of mobile drawer navigation, responsive table scroll/cards, and touch-friendly buttons.

