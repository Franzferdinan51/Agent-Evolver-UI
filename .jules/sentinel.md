## 2024-05-23 - Source Code Disclosure via Static Files
**Vulnerability:** The backend server was mounting the entire project root as a static directory to serve the frontend. This allowed anyone to download source code, configuration files, and potentially secrets by requesting them directly (e.g., /backend/server.py).
**Learning:** The developer likely did this for convenience to serve the frontend without a build step in development, but failed to separate development from production logic.
**Prevention:** Always serve static files from a dedicated build directory (e.g., dist/) and ensure it does not contain sensitive files. Never mount the project root in a production web server.
