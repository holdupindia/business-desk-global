# DATABASE_SCHEMA.md — Banglar Rajniti Relational Data Model

## Relational Entities & Relationships

### 1. User & Identity
- `User`: ID, email (unique), passwordHash, name, role (SUPER_ADMIN, ADMIN, MANAGING_EDITOR, SECTION_EDITOR, REPORTER, COPY_EDITOR, PUBLISHING_MANAGER, READONLY_ANALYST), avatar, bio, isActive, createdAt, updatedAt.
- `DeskAssignment`: Link between `User` (Editor/Reporter), and `Category` or `Region` (Desk). Includes permissions (`canApprove`, `canPublish`, `isPrimary`).

### 2. Editorial Hierarchy & Organization
- `Category`: ID, name, slug (unique), description, orderIndex, isNavVisible, parentId (self-relation for subcategories).
- `Region`: ID, name, slug (unique), description, orderIndex, isActive (e.g. West Bengal, Kolkata, North Bengal, South Bengal).

### 3. Article Core & Content
- `Article`:
  - `id`: CUID/UUID
  - `title`, `subtitle`, `slug` (unique), `summary`, `contentHtml`
  - `status`: DRAFT, SUBMITTED_FOR_REVIEW, IN_REVIEW, REVISION_REQUESTED, APPROVED, SCHEDULED, PUBLISHED, ARCHIVED
  - `featuredImage`, `imageCaption`, `imageCredit`
  - `authorId` (User FK), `assignedEditorId` (User FK)
  - `categoryId` (Category FK), `regionId` (Region FK)
  - `isBreaking`, `breakingPriority`, `breakingExpiresAt`
  - `isLeadStory`, `isFeatured`, `viewCount`
  - `publishedAt`, `scheduledFor`
  - `seoTitle`, `seoDescription`, `canonicalUrl`
  - `createdAt`, `updatedAt`
- `ArticleRevision`: Historical versions of title, summary, contentHtml, changedByUserId, timestamp.
- `ArticleComment`: Internal editorial review feedback and revision requests linked to Article and User.

### 4. Media Library
- `MediaAsset`: ID, title, filename, fileUrl, mimeType, sizeBytes, width, height, altText, caption, credit, uploadedByUserId, createdAt.

### 5. Homepage & Breaking Control
- `HomepageLayout`: Sections configuration, pinned article IDs, order index, updatedByUserId.
- `BreakingAlert`: Active live ticker items with expiration and priority.

### 6. System Audit & Notifications
- `AuditLog`: Action, entityType, entityId, performedByUserId, detailsJson, ipAddress, timestamp.
- `Notification`: RecipientUserId, title, message, link, isRead, createdAt.
- `SiteSettings`: Key-value or singleton configuration for publication name, branding, tagline, contact info, SEO defaults.

