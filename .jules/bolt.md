## 2024-05-22 - High Frequency Re-render Cascade
**Learning:** The application updates state (logs/metrics) at high frequency. This causes the root `App` component to re-render, forcing all child components to re-render. Static components like `Sidebar` were wasting significant CPU cycles reconciling their DOM on every single log update.
**Action:** Apply `React.memo` to static shell components (`Sidebar`, `Navigation`, `Headers`) early in high-frequency dashboard applications to isolate them from rapid state updates in the parent.
