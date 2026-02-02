## 2024-05-23 - Simulation Loop Optimization
**Learning:** The simulation loop in `App.tsx` was destroying and recreating the `setInterval` every second because `metrics` was included in the dependency array to avoid stale closures. This caused unnecessary interval teardown and setup overhead.
**Action:** Refactored to use `useRef` for tracking the latest `step` value. This allows reading the latest state inside the interval callback without adding it to the dependency array, keeping the interval stable.
