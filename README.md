# Quantum Master

A full‑stack quantum playground combining a FastAPI backend (Qiskit simulations + Supabase persistence) with a React + Vite frontend for authentication, project management, and visualizing quantum states.

## Repository Structure

- backend/
  - main.py: FastAPI app entry and CORS configuration
  - routes/: auth, projects, results, simulate endpoints
  - middleware/auth_middleware.py: JWT verification using Supabase
  - qiskit_jobs/simulator.py: Qiskit-based simulator (Aer)
  - supabase_client.py: Supabase client bootstrap
  - requirements.txt: Python dependencies
  - .env: Backend environment variables
- frontend/
  - src/: React app (Vite)
  - package.json: Frontend dependencies and scripts (Vite)
- frontend/quantum-frontend/: Legacy CRA app (not used). Keep ignored.

## Features

- Auth: Email/password using Supabase.
- Protected routes and token storage on the client.
- Projects: Create and list user‑scoped quantum projects.
- Results: Persist and view simulation outputs by project.
- Simulator: Qiskit Aer simulation with stepwise statevector and optional counts.
- Bloch visualization hook for 1‑qubit state vectors.

## Requirements

- Windows 10/11 or macOS/Linux
- Python 3.10+
- Node.js 18+

## Environment Variables

Backend (backend/.env):
- SUPABASE_URL=your-supabase-url
- SUPABASE_KEY=your-supabase-anon-or-service-key

Note: The repository includes placeholders; replace with your own. Never commit secrets in production.

Frontend (frontend/.env):
- VITE_SUPABASE_URL=your-supabase-url
- VITE_SUPABASE_KEY=your-supabase-anon-key

## Install and Run (Local)

Open two terminals.

Terminal 1: Backend
1. cd backend
2. python -m venv .venv
3. .venv\\Scripts\\activate (Windows) or source .venv/bin/activate (macOS/Linux)
4. pip install -r requirements.txt
5. uvicorn main:app --host 0.0.0.0 --port 8000 --reload

Terminal 2: Frontend
1. cd frontend
2. npm install
3. npm run dev (http://localhost:5173)

CORS
- Backend allows all origins for local development. For production, restrict allow_origins to your deployed frontend domain.

## API Overview

Auth
- POST /auth/signup {email, password}
- POST /auth/login {email, password} -> {access_token}

Private route
- GET /private (Authorization: Bearer <token>)

Projects
- POST /projects/create {title, description}
- GET /projects/list

Results
- POST /results/save {project_id, result}
- GET /results/by_project/:project_id

Simulator
- POST /simulate/run {project_id?, num_qubits, gates, shots, save_result?}
- POST /api/statevector {gates:[{name, target}]}

## Notes on Qiskit Compatibility

- Using qiskit==0.46.0 with qiskit-aer==0.13.3
- Simulator updated to import Aer from qiskit_aer and use backend.run(transpile(...)).

## Production Deployment

Backend
- Option A: Deploy to Render/Railway (Dockerless). Set SUPABASE_URL and SUPABASE_KEY env vars. Run command: uvicorn main:app --host 0.0.0.0 --port $PORT
- Option B: Docker
  - Dockerfile (example):
    FROM python:3.11-slim
    WORKDIR /app
    COPY backend/requirements.txt .
    RUN pip install --no-cache-dir -r requirements.txt
    COPY backend/ .
    EXPOSE 8000
    CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

Frontend
- Deploy to Vercel/Netlify/Cloudflare Pages
- Build: npm run build (Vite)
- Output: dist/
- Set env vars: VITE_SUPABASE_URL, VITE_SUPABASE_KEY

## Known Considerations

- The nested frontend/quantum-frontend is legacy and not wired. Use frontend/ (Vite) app.
- Ensure your Supabase project has tables: quantum_projects(id, user_id, title, description, created_at) and quantum_results(id, project_id, result_json, created_at), with RLS configured appropriately if you enforce row‑level security.

## Development Tips

- Auth token storage is in localStorage as token; requests set Authorization: Bearer <token>.
- Update frontend API base URL if backend runs on a different host/port.
- For stricter CORS, set allow_origins to ["http://localhost:5173"] in backend/main.py for local dev.

## Scripts Summary

Backend
- uvicorn main:app --host 0.0.0.0 --port 8000 --reload

Frontend
- npm run dev
- npm run build
- npm run preview

## License

MIT (adjust as needed)
