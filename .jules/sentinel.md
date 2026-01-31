# Sentinel Journal - Security Learnings

## 2026-01-31 - Source Code Exposure via Static Files
**Vulnerability:** The backend server was configured to mount the project root directory as a static file source when the production build (`dist/`) was missing. This exposed the entire source code (including backend logic, database, and configuration) to anyone with network access.
**Learning:** Developers often default to serving the current directory for convenience during development, but this "fail-open" behavior allows Directory Traversal and Information Disclosure in production-like environments or misconfigured deployments.
**Prevention:** Always use a specific, isolated directory (like `dist/` or `public/`) for static files. If that directory doesn't exist, fail securely (e.g., return an error or warning) rather than falling back to an insecure default like the project root.
