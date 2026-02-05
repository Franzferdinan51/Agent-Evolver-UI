## 2025-05-23 - Simulation Loop Re-renders
**Learning:** The application simulates real-time metrics by updating the `metrics` and `logs` state every second in `App.tsx`. This causes the entire component tree to re-render, including expensive sub-components like `AgentOmnibar` and `Sidebar`.
**Action:** When working with high-frequency state updates in React root components, ensure expensive children are wrapped in `React.memo` and all props passed to them (especially event handlers) are memoized with `useCallback`. This reduced main thread blocking significantly.
