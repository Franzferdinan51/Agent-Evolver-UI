# Bolt's Performance Journal

## 2024-10-27 - React Render Waterfalls & Interval Loops
**Learning:** High-frequency `setInterval` loops in React components (like simulation ticks) can cause massive performance degradation if they trigger root-level state updates that cascade to un-memoized child components. Additionally, including the loop state (e.g., `metrics` array) in the `useEffect` dependency array forces the interval to be torn down and recreated on every tick, adding unnecessary overhead.
**Action:**
1. Use `useRef` to track mutable loop state (like step counters) inside `useEffect` without triggering effect re-execution.
2. Memoize expensive or static child components (`React.memo`) when their parent re-renders frequently.
3. Use stable callbacks (`useCallback`) or stable state setters for event handlers passed to memoized children.
