# SENTINEL JOURNAL

This journal records CRITICAL security learnings, vulnerability patterns, and architectural gaps discovered during security reviews.
Entries are only for non-routine findings that provide unique value or context for future security work.

---

## 2026-01-30 - Project Root Exposure via Static Files
**Vulnerability:** The backend server was configured to mount the entire project root as a static file directory to serve the frontend. This allowed unauthenticated attackers to download sensitive source code files (e.g., `backend/server.py`, `.env`) via path traversal.
**Learning:** When serving a Single Page Application (SPA) from a backend framework (like FastAPI), strictly separate source code from build artifacts. Defaults like `os.path.join(..., "..")` can inadvertently expose the entire repository if the build directory is missing or misconfigured.
**Prevention:** Always serve static files from a dedicated, isolated directory (e.g., `dist/`, `public/`). Implement a check to ensure this directory exists and only serve from it. Never fall back to serving the root directory.

## 2026-01-30 - Missing Python Exclusions in .gitignore
**Vulnerability:** The repository lacked standard Python exclusions in `.gitignore` (e.g., `*.db`, `__pycache__`). This creates a high risk of accidentally committing sensitive local databases (containing API keys or PII) or binary artifacts.
**Learning:** In hybrid projects (Node + Python), typical templates often miss the "other" language's ignore rules. Always verify `.gitignore` covers ALL languages used in the project.
**Prevention:** Audit `.gitignore` during initial setup or security reviews. Add exclusions for all generated files, databases, and secrets.
