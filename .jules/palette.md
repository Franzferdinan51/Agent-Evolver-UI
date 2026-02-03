## 2025-02-18 - Icon-Only Button Accessibility
**Learning:** Icon-only buttons (like those using Lucide icons) are completely invisible to screen readers if they lack `aria-label`, even if they have a `title` tooltip. The `title` attribute is often not read by all screen readers or requires specific settings.
**Action:** Always pair `title="Tooltip Text"` with `aria-label="Action Name"` on every icon-only button component.
