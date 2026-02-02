## 2026-02-02 - Icon-Only Buttons Missing ARIA Labels
**Learning:** The codebase heavily relies on `lucide-react` icons for buttons (Omnibar, Toasts) but consistently omits `aria-label` attributes, relying only on `title` in some cases, or nothing at all. This makes the "God Mode" (Omnibar) inaccessible to screen readers.
**Action:** Always enforce a pattern of `<button aria-label="...">` for any button that has no text content. `title` is insufficient for full accessibility.
