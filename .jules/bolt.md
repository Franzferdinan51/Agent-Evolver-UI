## 2025-05-15 - React Render Waterfall
**Learning:** The application drives simulation state (metrics/logs) from the root `App` component using a `setInterval` or WebSocket. This triggers a full component tree re-render every second (or faster).
**Action:** In this architecture, `React.memo` on all major layout components (Sidebar, Charts, Omnibar) is not optional but required to prevent main-thread saturation. Also, strictly use `useCallback` for all handlers passed to these components, as inline functions defeat memoization.
