## 2025-05-23 - [Render Waterfall Optimization]
**Learning:** The `App.tsx` component was passing inline function references to child components. Since `App.tsx` re-renders frequently (due to WebSocket logs/metrics), this caused all children to re-render, creating a performance waterfall.
**Action:** Always wrap event handlers passed to frequent re-rendering parents in `useCallback`. Ensure children are memoized with `React.memo`.

## 2025-05-23 - [Frontend Entry Point]
**Learning:** The `index.html` file was missing the `<script module src="/index.tsx">` tag. This prevented the application from booting in Vite dev mode.
**Action:** Always verify `index.html` contains the entry point script tag when setting up or debugging a Vite project.
