## 2024-05-23 - Icon-Only Buttons and Accessibility
**Learning:** This codebase frequently uses icon-only buttons (like logout, settings, close) without `aria-label` attributes. While some have `title` tooltips, this is insufficient for screen reader users who rely on accessible names.
**Action:** Always verify icon-only buttons have an `aria-label`. If a visible label is missing, an accessible label is mandatory. Use `pnpm build` to verify syntax as linting scripts are missing.
