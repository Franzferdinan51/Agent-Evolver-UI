## 2026-01-26 - Icon-Only Button Accessibility Pattern
**Learning:** The codebase frequently uses icon-only buttons with `title` attributes but missing `aria-label` attributes, making them inaccessible to screen readers.
**Action:** When working on UI components in this repo, always proactively check icon-only buttons and ensure `aria-label` is present, duplicating the `title` text if appropriate.
