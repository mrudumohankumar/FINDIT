# FINDIT – Smart Lost & Found Platform

**Tagline:** "Lost something? Let's bring it home."

A complete, production-ready full-stack web application for managing lost and found items. Built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, and Socket.IO.

---

## 📁 Project Structure

```
findit/
├── client/                 # Frontend (React + Vite + Tailwind)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── components/
│       │   ├── Badge.jsx, Button.jsx, Card.jsx, EmptyState.jsx
│       │   ├── Footer.jsx, Input.jsx, Loader.jsx, Navbar.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/AuthContext.jsx
│       ├── hooks/useApi.js
│       ├── layouts/DashboardLayout.jsx
│       ├── pages/ (Landing, Login, Register, Dashboard, etc.)
│       └── styles/index.css
├── server/                 # Backend (Node.js + Express + MongoDB)
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/, controllers/, middleware/, models/
│   ├── routes/, services/, sockets/, utils/
└── README.md
```

---

## 🚀 Features

- **Landing page** – Hero, statistics, how-it-works, categories, testimonials
- **Authentication** – Register, login, forgot/reset password with JWT + bcrypt
- **User dashboard** – Stats, quick actions, recent reports, matches, notifications
- **Report lost/found item** – Multi-step forms with image upload
- **Browse/Explore** – Search, category filters, grid/list view
- **Item details** – Image gallery, secure contact, claim action
- **AI smart matching** – Rule-based scoring engine (0–100) with fallback
- **Match notifications** – Socket.IO real-time, persisted in MongoDB
- **Messaging** – One-to-one secure conversations
- **Claims** – Submit, review, approve/reject
- **Admin dashboard** – User management, reports moderation, analytics
- **Image uploads** – Cloudinary integration
- **Security** – Helmet, CORS, rate limiting, mongo sanitization, JWT cookies

---

## ⚙️ Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Cloudinary account (optional, for image uploads)

### 1. Backend
```bash
cd server
cp .env.example .env
# Edit .env with your values
npm install
```

### 2. Frontend
```bash
cd ../client
cp .env.example .env
npm install
```

---

## ▶️ Running

**Backend:**
```bash
cd server
npm run dev
# http://localhost:5000
```

**Frontend:**
```bash
cd client
npm run dev
# http://localhost:5173
```

---


## ⚙️ Environment Configuration

### server/.env

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/findit

JWT_SECRET=your_super_secret_jwt_key_change_me
JWT_EXPIRE=7d
COOKIE_EXPIRE=7

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USER=your_email_user
EMAIL_PASS=your_email_pass
EMAIL_FROM=FINDIT <noreply@findit.local>

SOCKET_ORIGINS=http://localhost:5173
```

### client/.env

## 📡 API Endpoints

### Auth
- `POST /api/auth/register` – Register
- `POST /api/auth/login` – Login
- `POST /api/auth/logout` – Logout
- `GET /api/auth/me` – Current user
- `POST /api/auth/forgot-password` – Reset email
- `POST /api/auth/reset-password/:token` – Reset password

### Lost / Found Items
- `POST /api/lost` | `POST /api/found` – Create report
- `GET /api/lost` | `GET /api/found` – List (filters: status, category, search, page, limit)
- `GET /api/:type/:id` – Get single
- `PUT /api/:type/:id` – Update (owner/admin)
- `DELETE /api/:type/:id` – Delete (owner/admin)
- `GET /api/:type/me` – My reports

### Matching
- `GET /api/matches` – My matches
- `POST /api/matches/run` – Run matching engine
- `PATCH /api/matches/:id/dismiss` – Dismiss match

### Claims / Notifications / Messages
- `POST /api/claims` – Create claim
- `GET /api/claims` – List claims
- `PATCH /api/claims/:id/status` – Update status
- `GET /api/notifications` – My notifications
- `PATCH /api/notifications/:id/read` – Mark read
- `GET /api/messages/conversations` – Conversations
- `POST /api/messages` – Send message

### Admin (admin role only)
- `GET /api/admin/dashboard` – Stats
- `GET /api/admin/users` – List users
- `PATCH /api/admin/users/:id/suspend` – Suspend/activate
- `GET /api/admin/reports` – All reports
- `PATCH /api/admin/reports/:id/status` – Update status

---

## 🔒 Security

- Passwords hashed with bcrypt (12 salt rounds)
- JWT in httpOnly cookies
- Role-based access control (user/admin)
- Input sanitization (mongo-sanitize, xss)
- Rate limiting (150 req / 15 min)
- File validation (image types, 5MB max)
- Ownership checks on all mutations

---


```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

> If Cloudinary credentials are not configured, image uploads are disabled gracefully. If email credentials are missing, emails are logged to console.

---

## 🌱 Seed Demo Data

```bash
cd server
npm run seed
```

**Demo credentials:**
- User: `user1@demo.findit.local` / `password123`
- Admin: `admin@demo.findit.local` / `admin123`

---

## 🧪 Testing Checklist

- Registration, login, auth persistence
- Lost-item & found-item submission (4-step forms)
- Image upload (requires Cloudinary)
- Search and filters on Browse page
- Matching engine (check /matches)
- Claims, notifications, messaging
- Admin permissions (/admin)
- API error handling

---
