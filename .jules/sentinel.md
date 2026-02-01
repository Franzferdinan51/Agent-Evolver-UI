## 2025-05-15 - Source Code Exposure via Static Files
**Vulnerability:** The backend server was configured to serve the entire project root directory as static files. This allowed attackers to download sensitive backend source code (e.g., `server.py`, `database.py`) by crafting simple URLs.
**Learning:** When using `StaticFiles` in FastAPI (or similar frameworks), pointing it to the project root is dangerous because it exposes everything, including the server code itself.
**Prevention:** Always serve static files from a dedicated build directory (e.g., `dist/`, `build/`). Add checks to ensure this directory exists and do not fall back to serving the root directory.
