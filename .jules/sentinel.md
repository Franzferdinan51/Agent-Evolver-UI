## 2025-05-19 - Path Traversal in Static File Serving
**Vulnerability:** The FastAPI backend was mounting the entire project root (`/`) as a static file directory. This exposed all source code, configuration files, and potentially sensitive data (like `.env` or `.git`) to unauthenticated users via simple HTTP GET requests (e.g., `/backend/server.py`).
**Learning:** Using `project_root` as the directory for `StaticFiles` is dangerous. Always serve from a dedicated, isolated build directory (like `dist/` or `static/`).
**Prevention:** Explicitly target the build artifact directory (e.g., `dist`) and verify its existence before mounting. If the directory doesn't exist (e.g., in dev before build), handle it gracefully (e.g., return a warning) rather than falling back to an insecure default.
