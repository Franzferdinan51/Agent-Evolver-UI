# Palette's UX Journal

This journal documents critical UX and accessibility learnings from the AgentEvolver Dashboard project.

## 2024-05-22 - [Accessiblity in "God Mode" Interfaces]
**Learning:** Complex, "Omnibar" style interfaces often rely heavily on iconography to save space, but this creates significant barriers for screen reader users and those unfamiliar with the specific icons.
**Action:** Always enforce a strict "No Icon-Only Button Without Label" policy, especially for high-power tools like the AgentOmnibar. Use `aria-label` for screen readers and `title` for tooltips.
