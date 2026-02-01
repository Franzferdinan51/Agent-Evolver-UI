# Palette's Journal

## 2025-02-14 - Icon-only Button Accessibility
**Learning:** Several critical interactive elements (Omnibar FAB, Sidebar controls) rely solely on icons without accessible labels. This excludes screen reader users from key functionality like "Open Agent", "Logout", or "Settings".
**Action:** Enforce a pattern where every icon-only button must have an `aria-label` (for screen readers) and `title` (for mouse users) to ensure universal access.
