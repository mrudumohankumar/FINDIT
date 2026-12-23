# Deployment checklist

## Backend (Render or similar)
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`
- `CLIENT_URL` must exactly match the deployed frontend origin, e.g. `https://your-app.vercel.app`.
- Add persistent disk or external object storage for uploaded images.

## Frontend (Vercel or similar)
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment: `VITE_API_URL=https://your-backend.example.com/api`

## SPA routing
Create `frontend/vercel.json` with:
```json
{"rewrites":[{"source":"/(.*)","destination":"/"}]}
```
