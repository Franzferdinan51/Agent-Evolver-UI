# Palette's Journal - Critical Learnings

## 2024-05-22 - Initial Setup
**Learning:** This repo lacks standard lint/test scripts in package.json.
**Action:** Will verify changes via build and manual inspection, and focus on fundamental accessibility patterns that don't require complex testing infrastructure.

## 2024-05-22 - Icon-Only Button Accessibility
**Learning:** High usage of icon-only buttons (especially in toolbars) without ARIA labels or pressed states.
**Action:** Systematically audit all toolbars (Chat, Sidebar, CommandPalette) for missing accessible names and state indicators.
