## 2024-05-22 - Modal Accessibility Pattern
**Learning:** Modals often lack basic interaction expectations like click-outside-to-close and semantic roles.
**Action:** Always wrap modal content in a backdrop with `onClick={(e) => e.target === e.currentTarget && onClose()}` and `role="dialog" aria-modal="true"`.
