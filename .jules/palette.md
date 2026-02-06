# Palette's Journal

## 2026-02-06 - Accessibility and App Resilience
**Learning:** Icon-only buttons (like the logout button in Sidebar) are invisible to screen readers without `aria-label`. Navigation links need `aria-current="page"` to indicate active state programmatically, not just visually.
**Action:** Always add `aria-label` and `title` to icon-only buttons. Use `aria-current` for navigation components.

**Learning:** Client-side SDKs (like `GoogleGenAI`) that require API keys in the constructor can crash the entire React app if `process.env.API_KEY` is undefined in the browser.
**Action:** Provide a fallback empty string or dummy key in the constructor to prevent runtime crashes, even if the service calls will fail later.

**Learning:** Vite apps require the entry point script (`<script type="module" src="/index.tsx"></script>`) to be present in `index.html`. Missing this prevents the app from mounting entirely.
**Action:** Verify `index.html` structure when diagnosing "blank page" issues in Vite projects.
