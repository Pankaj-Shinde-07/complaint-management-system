# College Complaint Management System (CCMS)
## Project Summary & Handoff Document

---

## 🌐 Live URLs

| Portal | URL |
|--------|-----|
| 🎓 Student Portal (Submit Complaints) | https://frontend-five-delta-abmxtf4zgy.vercel.app |
| 🛡️ Admin Panel (Manage Complaints) | https://frontend-five-delta-abmxtf4zgy.vercel.app → Admin Panel tab |
| 🔌 Backend API (Health Check) | https://ccms-backend-7a2s.onrender.com/api/health |
| 📦 GitHub Repository | https://github.com/Pankaj-Shinde-07/complaint-management-system |

> **Note:** Data is stored in-memory on the backend. It resets on server restart (Render free tier sleeps after 15 min inactivity). For persistence, connect a MySQL DB using `schema.sql`.

---

## 🏗️ OOP Concepts Applied

### 1. Inheritance (`BaseModel → Complaint`)
```
BaseModel (Abstract)
  └── Complaint (Concrete)
```
- `BaseModel` provides private `#id` and `#createdAt` fields with getters
- Enforces abstract class semantics — throws if instantiated directly
- `Complaint` calls `super({ id, createdAt })` and adds domain-specific private fields
- `toJSON()` is an **abstract method** in BaseModel — overridden in Complaint (Polymorphism)

### 2. Encapsulation
- All model fields declared as **private** using ES2022 `#` syntax
- No direct property access — only via controlled getters and validated setters
- Example: `complaint.status = 'Invalid'` throws before corrupting state

### 3. Repository Pattern (Separation of Concerns)
```
ComplaintRepository (Data Layer)
  └── findAll / findById / insert / update / delete / getStats
      └── All SQL / in-memory logic isolated here
Routes (HTTP Layer)
  └── No SQL — only calls Repository methods
Complaint (Domain Layer)
  └── Validation, serialisation, no I/O
```

### 4. Observer Pattern (NotificationService)
- Singleton service with private subscriber list
- Fires events on complaint lifecycle: `created`, `status_updated`, `deleted`
- Zero coupling — routes call `notifications.onComplaintCreated(c)`, not HTTP logic

---

## 🔑 Default Credentials

| Role | Credential |
|------|-----------|
| Admin Panel | No login required — open access (demo mode) |
| API | No auth token — open API (demo mode) |

> For production: add JWT authentication middleware to `/api/complaints` PATCH/DELETE routes.

---

## 📋 Feature Checklist

| Feature | Status |
|---------|--------|
| Submit Complaint (with file attachment simulation) | ✅ |
| Priority Level (Low / Medium / High) | ✅ |
| Dashboard with live stats + Refresh | ✅ |
| Admin Panel — search, filter, sort | ✅ Server-side |
| Admin Panel — Priority filter | ✅ |
| Admin Panel — Update status + remarks + priority | ✅ |
| Admin Panel — Delete complaint | ✅ |
| CSV Export | ✅ |
| Dark / Light Mode (persisted) | ✅ |
| Production build (Vite, ~360ms) | ✅ |
| Security (Helmet, Compression) | ✅ |
| OOP: BaseModel → Complaint inheritance | ✅ |
| OOP: NotificationService (Observer) | ✅ |
| MySQL schema (schema.sql) | ✅ Ready when DB available |
| Deployment: Vercel (Frontend) | 🚀 See below |
| Deployment: Render (Backend) | 🚀 See below |

---

## 🚀 Quick Deployment

### Frontend → Vercel
```bash
cd frontend
vercel --prod
# Set: VITE_API_BASE_URL = https://your-backend.onrender.com
```

### Backend → Render
1. Push repo to GitHub
2. Render → New Web Service → connect repo
3. Root: `backend` | Build: `npm install` | Start: `node server.js`
4. Env: `NODE_ENV=production`, `PORT=10000`, `FRONTEND_URL=https://your-app.vercel.app`

---

## 🗂️ Project Structure

```
complaint-management-system/
├── frontend/               # React + Vite + Tailwind v4
│   ├── src/
│   │   ├── api/            # Centralised API + CSV export
│   │   ├── context/        # ThemeContext (dark mode)
│   │   ├── components/     # Navbar, ComplaintCard
│   │   └── pages/          # Dashboard, SubmitComplaint, AdminPanel
│   ├── dist/               # Production build output
│   └── vercel.json         # Vercel SPA routing config
├── backend/                # Node.js + Express
│   ├── src/
│   │   ├── models/         # BaseModel.js, Complaint.js (OOP)
│   │   ├── repositories/   # ComplaintRepository.js
│   │   ├── routes/         # complaints.js, stats.js
│   │   └── services/       # NotificationService.js
│   ├── schema.sql          # MySQL DDL (for future DB upgrade)
│   ├── Dockerfile          # Docker container config
│   ├── Procfile            # Render/Heroku process file
│   └── server.js           # Production-hardened Express entry
├── DEPLOYMENT.md           # Step-by-step deployment guide
└── PROJECT_SUMMARY.md      # This file
```
