## 2024-05-22 - Icon-Only Button Accessibility
**Learning:** The application heavily relies on icon-only buttons for critical actions (Omnibar toggle, Settings, Logout) but consistently lacks 'aria-label' attributes, making them invisible to screen readers.
**Action:** Enforce a rule to always pair icon-only buttons with 'aria-label' and 'title' attributes during component creation.
