# Sentinel's Journal

## 2025-02-02 - Directory Traversal via Static Mount
**Vulnerability:** The backend `server.py` was mounting the project root (`/`) as a static file directory when `index.html` was present. This allowed unauthenticated users to access any file in the project (e.g., `/backend/server.py`, `.env`, `.git/config`) by simply requesting the path.
**Learning:** Checking for the existence of `index.html` in the root and then mounting the root is a dangerous pattern for "convenience". It conflates the source directory with the distribution directory.
**Prevention:** Always define a specific, isolated directory for static assets (like `dist/` or `public/`). Never mount the project root or parent directories as static file sources. Verify the directory exists and is the intended build artifact before mounting.
