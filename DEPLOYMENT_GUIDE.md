# Deployment Guide: Render (Backend) & Vercel (Frontend)

## Backend Deployment on Render

### Prerequisites
- GitHub account with the repo pushed
- Render account (https://render.com)

### Steps to Deploy:

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Add deployment configuration"
   git push origin main
   ```

2. **On Render Dashboard:**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Fill in service details:
     - **Name:** `quantum-backend`
     - **Runtime:** `Python 3.11`
     - **Build Command:** `pip install -r backend/requirements.txt`
     - **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
   
3. **Add Environment Variables in Render:**
   - Click "Environment" tab
   - Add these variables:
     - `SUPABASE_URL` = Your Supabase URL
     - `SUPABASE_KEY` = Your Supabase API Key

4. **Deploy**
   - Click "Create Web Service"
   - Render will automatically build and deploy
   - Copy your backend URL (e.g., `https://quantum-backend.onrender.com`)

## Frontend Deployment on Vercel

### Prerequisites
- GitHub account with the repo pushed
- Vercel account (https://vercel.com)

### Steps to Deploy:

1. **On Vercel Dashboard:**
   - Click "Add New..." → "Project"
   - Import your GitHub repository
   - Select the project root directory

2. **Configure Build Settings:**
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install` (default)

3. **Add Environment Variables:**
   - Go to "Settings" → "Environment Variables"
   - Add these variables:
     - `VITE_BACKEND_URL` = Your Render backend URL (e.g., `https://quantum-backend.onrender.com`)
     - `VITE_SUPABASE_URL` = Your Supabase URL
     - `VITE_SUPABASE_KEY` = Your Supabase API Key

4. **Connect Backend URL:**
   - Update `frontend/src/api.js` to use the environment variable:
     ```javascript
     const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
     ```

5. **Deploy**
   - Click "Deploy"
   - Vercel will build and deploy automatically
   - Get your frontend URL (e.g., `https://quantum-frontend.vercel.app`)

## Important Notes

- **CORS Configuration:** Your backend CORS is set to allow all origins (`*`), which is fine for development but consider restricting it in production:
  ```python
  allow_origins=["https://your-vercel-domain.vercel.app"]
  ```

- **Environment Variables:** Always keep sensitive keys in environment variables, never commit them to Git

- **Testing:** After deployment, test the following:
  1. Frontend loads correctly
  2. API calls from frontend to backend work
  3. Supabase authentication functions

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend deploys but frontend can't reach it | Verify `VITE_BACKEND_URL` in Vercel matches Render URL |
| 404 errors on frontend routes | Check `vercel.json` rewrites for SPA routing |
| Supabase auth fails | Confirm `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` are correct |
| Build fails on Render | Check `requirements.txt` for version conflicts |

## Post-Deployment Checklist

- [ ] Backend deployed successfully on Render
- [ ] Frontend deployed successfully on Vercel
- [ ] Environment variables set on both platforms
- [ ] CORS configuration updated for production domain
- [ ] Frontend can communicate with backend
- [ ] Authentication works end-to-end
- [ ] Update your Supabase redirect URLs (if using OAuth)
