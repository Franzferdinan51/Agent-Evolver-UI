## 2024-05-21 - [Log Rendering Optimization]
**Learning:** The `LogConsole` component was re-rendering all log items on every update (O(N)). Extracting the item to `LogItem` and using `React.memo` reduces this to O(1) for append-only updates.
**Action:** Always check high-frequency list components for memoization opportunities, especially when the list grows over time.

## 2024-05-21 - [Vite Entry Point Missing]
**Learning:** `index.html` was missing the module script tag for `index.tsx`, causing `vite build` to produce valid-looking but empty output (no JS chunks), which made the app load as a blank page.
**Action:** Verify `index.html` structure when `vite build` output seems suspiciously small or the app is blank despite no build errors.
