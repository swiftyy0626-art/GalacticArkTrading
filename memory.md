# Project memory

## Product intent & audience

- ARK: Survival Ascended creature shop for the Galactic Republic tribe/community.
- Users browse creatures, filter/search, add to cart, and export Discord-formatted order text.
- Admins manage listings and survival tips via a password-protected admin mode.

## Brand personality & voice

- Sci-fi / galactic senate tone; "Galactic Republic" branding with deep-space visuals.
- UI copy tends toward concise, production-ready labels; redundant empty-state phrases are being trimmed.

## Visual design & UX direction

- Glassmorphism cards and panels over deep-space starfield backgrounds.
- Creature cards must show full, non-cropped images.
- Lucide React icons used throughout; Tailwind utility classes for styling.
- Tabs/views include creature shop and ARK Survival tips.
- Cart implemented as a slide-out drawer with Discord order export.
- Search and filter tools present on the shop view.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, React hooks, Lucide React only — no extra UI/icon packages.
- Import via `@/` path alias to `src/`.
- Empty states should be minimal and non-redundant; removed "Check back soon for new tribe knowledge" so the tips empty state only says "No survival tips have been posted yet."
- Builds are verified after each change.

## Open questions & assumptions

- Admin password value and storage method not yet specified.
- Creature data source (static JSON vs. backend/API) not confirmed.
- Filtering dimensions (level, gender, stats, price) inferred but not finalized.
- Discord export format details not fully captured.