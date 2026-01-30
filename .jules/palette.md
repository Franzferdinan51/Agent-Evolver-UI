## 2024-05-22 - Icon-Only Buttons Accessibility
**Learning:** Icon-only buttons are pervasive in modern UIs (like this dashboard's Omnibar and LogConsole) but are invisible to screen readers without explicit labels. `title` attributes are insufficient as they don't consistently map to accessible names.
**Action:** Always enforce `aria-label` on any button that lacks visible text content.
