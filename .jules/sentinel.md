## 2026-02-05 - Path Traversal in Static File Serving
**Vulnerability:** The backend server was mounting the project root directory (`backend/..`) to `/` to serve static files. This allowed any user to access source code, configuration files, and git history by requesting their paths (e.g., `/backend/server.py`).
**Learning:** Using `StaticFiles` with a root directory that includes sensitive source code (like the project root) is dangerous, even if intended for development convenience.
**Prevention:** Always scope `StaticFiles` mounts to a specific build directory (e.g., `dist/` or `static/`) that only contains public assets. Ensure this directory does not contain sensitive files.
