## 2026-01-28 - Source Code Exposure via Static Files
**Vulnerability:** The FastAPI backend was configured to serve the entire project root (`/`) as static files. This allowed any unauthenticated user to download source code, configuration files, and potentially the database by guessing file paths (e.g., `/backend/server.py`).
**Learning:** `StaticFiles(directory=root)` is dangerous in production-like environments or when the backend is co-located with source code. It breaks the "least privilege" principle by exposing everything by default.
**Prevention:** Always point static file servers to a specific build directory (like `dist/` or `public/`). Add checks to ensure the directory exists and fallback gracefully if it doesn't, rather than defaulting to a parent directory.
