# FINDIT — Lost & Found Platform

**Tagline:** Lost something? Let's bring it home.

A full-stack starter application for reporting lost/found items, searching reports, suggesting possible matches, and contacting report owners.

## Stack
- Frontend: React + Vite + React Router + plain CSS
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt
- Uploads: local disk via Multer (development); use Cloudinary/S3 for production
- Matching: explainable weighted text/category/location scoring

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas connection string
- npm

## Run locally

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET
npm install
npm run dev
```
API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### 2. Frontend
Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL, normally `http://localhost:5173`.

## Main features
- Register, login, logout, and protected routes
- Report lost or found items with an optional image
- Browse, search, and filter reports by type/category/location
- Item detail pages
- Match suggestions with a percentage and reasons
- Owner contact/message starter (authenticated message API)
- User dashboard with own reports
- Admin role field and admin-only report moderation endpoints
- Responsive UI and demo seed script
- API health endpoint and deployment notes

## Project map
```text
FINDIT/
├── backend/
│   ├── config/          MongoDB connection
│   ├── middleware/      JWT authentication and error handling
│   ├── models/          User, Item, Message
│   ├── routes/           Auth, items, messages, admin
│   ├── utils/            Match scoring
│   ├── uploads/          Local uploaded images (created automatically)
│   ├── server.js         Express entry point
│   └── seed.js           Optional demo data
└── frontend/
    ├── src/
    │   ├── components/   Navbar, item card, protected route
    │   ├── context/      Auth context
    │   ├── pages/        Home, explore, login, register, report, detail, dashboard
    │   ├── api.js        API client
    │   ├── App.jsx       Routes
    │   └── main.jsx      React entry
    └── index.html
```

## Important production notes
1. Set `CLIENT_URL` to the exact deployed frontend origin (no trailing slash).
2. Set `VITE_API_URL` to the backend API base, including `/api`.
3. Configure persistent storage or Cloudinary/S3 for uploads. Render's local filesystem may be ephemeral.
4. Use a strong unique `JWT_SECRET`; never commit `.env`.
5. Configure MongoDB Atlas network access for the deployed backend.
6. Add rate limiting, email verification, password reset, moderation workflows, and automated tests before public launch.
7. Deploy frontend and backend separately. Configure SPA rewrite rules on the frontend host so routes such as `/item/:id` resolve to `index.html`.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/items`
- `POST /api/items` (auth; multipart form, image field `image`)
- `GET /api/items/:id`
- `GET /api/items/:id/matches` (auth)
- `GET /api/items/mine` (auth)
- `PATCH /api/items/:id/status` (owner/admin)
- `POST /api/messages` (auth)
- `GET /api/messages/:userId` (auth)
- `GET /api/admin/items` (admin)
- `PATCH /api/admin/items/:id/hide` (admin)

This is a feature-rich MVP foundation, not a fully audited production service. Review security, privacy, storage, and legal requirements before public launch.
