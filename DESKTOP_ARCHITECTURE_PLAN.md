# Revised Desktop Architecture Plan - osu! Music Recommendation Application (osuBeap)

## 1. Executive Summary & Architecture Overview
This document outlines the revised local-first Windows desktop architecture for **osuBeap**, powered by an **Electron** desktop shell, a **React + Vite + Tailwind CSS** frontend, a **Python + FastAPI** backend, and local **SQLite** persistence. It incorporates secure local communication, proper data isolation outside the installation directory, secure credential management, safe database migration, and production packaging workflows.

---

## 2. Reusability & Required Changes

### A. What Can Be Reused
- **React Frontend Core**: Most UI components, pages (`HomeView`, `DownloadsView`, `SettingsView`), scoring engine breakdown display, and Tailwind styling.
- **FastAPI Core Logic**: Routers, Pydantic models, multi-attribute scoring algorithms, Jaccard similarity, and osu! API v2 client request wrappers.

### B. Required Changes & Adjustments
1. **Frontend Configuration (`src/services/api.js`)**:
   - Instead of static `import.meta.env.VITE_API_BASE_URL`, the frontend must dynamically discover the backend base URL (including a secure per-launch auth token/port) injected via Electron IPC or preload bridge.
2. **Backend Configuration & Storage (`config.py`, `database.py`)**:
   - Database paths and download directories must not rely on current working directories (`./osu_recommendations.db`). They must accept absolute paths supplied via environment variables from Electron pointing to `app.getPath('userData')`.
3. **Secret & Credential Handling**:
   - **Do not** compile osu! API client secrets directly into public binaries. 
   - For local use, secrets reside in an external `.env` file located in the user data directory. For future public distribution, implement an Authorization Code Grant (User Login Flow) so users authenticate with their own osu! accounts, eliminating bundled client secrets entirely.

---

## 3. Secure Local Backend Communication
- **Loopback Binding**: The FastAPI backend must bind exclusively to `127.0.0.1` (never `0.0.0.0`).
- **Dynamic Port Allocation & Token**: Electron will pick a random available ephemeral port upon startup, spawn FastAPI with that port and a cryptographically secure per-launch authentication token (passed via environment variables), and pass both securely to the React renderer via a secure preload bridge with **Context Isolation** enabled (`contextIsolation: true`, `nodeIntegration: false`).
- **CORS Restriction**: FastAPI CORS middleware will strictly allow requests originating from `http://127.0.0.1:{port}` or the local Electron renderer.

---

## 4. Safe SQLite Migration & Storage Strategy
- **User Data Directory**: All persistent state (`osu_recommendations.db`, cached beatmaps, downloads history, and settings) must be stored in Electron's `app.getPath('userData')`.
- **Pre-Migration Backup**: Before starting or migrating the database, the application will check if an old database exists in legacy folders, automatically create a timestamped backup (`osu_recommendations_backup_YYYYMMDD.db`), and safely move/initialize the active database in `userData`.
- **Database Version Management**: Implement a lightweight `schema_migrations` tracking table to handle future schema updates incrementally without data loss.

---

## 5. Development vs. Production Configurations
- **Development Mode**:
  - Vite runs on `http://localhost:5173` with HMR.
  - Uvicorn runs via Python virtual environment on `http://localhost:8000`.
  - Electron loads the Vite dev server URL.
- **Production Mode**:
  - React static files are built into `dist/`.
  - Python backend is compiled into a standalone folder using **PyInstaller** (`--onedir`).
  - Electron loads `index.html` from disk and spawns the compiled Python executable binary as a background child process.

---

## 6. Downloads & Settings Location
- Downloaded `.osz` beatmap archives and settings records will be stored in `app.getPath('userData')/Downloads` and `app.getPath('userData')/settings.json` (or SQLite), ensuring they remain untouched when updating or reinstalling the application.

---

## 7. Packaged Windows Application Testing
- **Verification Workflow**:
  1. Build frontend (`npm run build`).
  2. Package backend (`pyinstaller`).
  3. Package installer (`electron-builder`).
  4. Install and test the resulting unpacked/installer `.exe` locally on Windows to verify process spawning, backend health, SQLite migration, and IPC communication.

---

## 8. Future Public Distribution Readiness
- Prepare for OAuth Authorization Code Grant (User Login) to allow users to connect their personal osu! accounts.
- Keep codebase decoupled and modular so a future cloud deployment requires only switching API base URLs.
