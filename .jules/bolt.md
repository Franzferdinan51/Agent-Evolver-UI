## 2024-05-23 - Sidebar Re-renders due to High-Frequency Parent Updates
**Learning:** The `App.tsx` component updates its state (metrics, logs) at a high frequency (simulation loop or WebSocket). This causes all child components, including the static `Sidebar`, to re-render on every tick, which is unnecessary and affects performance.
**Action:** Wrap static structural components like `Sidebar` in `React.memo` when the parent component has high-frequency state updates. Ensure to remove `React.FC` type annotation when using `React.memo` to avoid TypeScript `MemoExoticComponent` errors.
