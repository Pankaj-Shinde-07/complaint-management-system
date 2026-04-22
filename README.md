# 🎓 College Complaint Management System (CCMS)

A full-stack monorepo for managing student complaints at a college/university. Students can submit complaints; administrators can track, update, and resolve them through a clean professional interface.

---

## 📂 Project Structure

```
complaint-management-system/
├── frontend/               # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/
│   │   │   └── complaints.js      # Axios API service layer
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Top navigation bar
│   │   │   └── ComplaintCard.jsx  # Reusable complaint card
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx      # Stats overview + recent complaints
│   │   │   ├── SubmitComplaint.jsx# Student complaint form
│   │   │   └── AdminPanel.jsx     # Admin management view
│   │   ├── App.jsx                # Root component + tab router
│   │   ├── main.jsx               # React 18 entry point
│   │   └── index.css              # Tailwind v4 + global styles
│   ├── index.html
│   └── vite.config.js             # Vite + Tailwind plugin + API proxy
│
├── backend/                # Node.js + Express API
│   ├── src/
│   │   ├── models/
│   │   │   └── complaint.js       # Complaint factory + validation
│   │   ├── data/
│   │   │   └── store.js           # In-memory store (replace with MySQL)
│   │   └── routes/
│   │       ├── complaints.js      # CRUD endpoints
│   │       └── stats.js           # Dashboard stats endpoint
│   ├── server.js                  # Express entry point (port 5000)
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm v9+

### 1. Start the Backend

```bash
cd complaint-management-system/backend
npm install       # only needed first time
npm run dev       # starts with --watch on port 5000
```

The API will be live at **http://localhost:5000**

### 2. Start the Frontend

Open a **second terminal**:

```bash
cd complaint-management-system/frontend
npm install       # only needed first time
npm run dev       # starts Vite dev server on port 5173
```

Open **http://localhost:5173** in your browser.

> The frontend proxies all `/api/*` calls to the backend via Vite's built-in proxy, so no CORS issues during development.

---

## 🔌 API Reference

| Method   | Endpoint                      | Description                         |
|----------|-------------------------------|-------------------------------------|
| `GET`    | `/api/complaints`             | List all complaints (filterable)    |
| `GET`    | `/api/complaints/:id`         | Get single complaint                |
| `POST`   | `/api/complaints`             | Submit a new complaint              |
| `PATCH`  | `/api/complaints/:id`         | Update status / admin remarks       |
| `DELETE` | `/api/complaints/:id`         | Delete a complaint                  |
| `GET`    | `/api/stats`                  | Dashboard summary statistics        |
| `GET`    | `/api/health`                 | Server health check                 |

### Query filters for `GET /api/complaints`
- `?status=Pending` — filter by status (`Pending`, `In Progress`, `Resolved`)
- `?category=Academic` — filter by category

---

## 🗄️ Complaint Data Model

```json
{
  "complaintId":  "uuid-v4",
  "studentName":  "Arjun Mehta",
  "studentEmail": "arjun@college.edu",
  "category":     "Academic | Infrastructure | Admin | Hostel | Other",
  "description":  "Detailed description of the complaint",
  "timestamp":    "2026-04-22T09:30:00.000Z",
  "status":       "Pending | In Progress | Resolved",
  "adminRemarks": "Optional admin response"
}
```

---

## 🛢️ Migrating to MySQL

The codebase is designed for a zero-pain migration:

1. **`backend/src/data/store.js`** — Replace `getAll`, `getById`, `insert`, `update`, `remove` helpers with Sequelize / Knex queries.
2. **`backend/src/models/complaint.js`** — Contains the MySQL `CREATE TABLE` DDL as a comment. Run it to create the table.
3. No changes needed to routes, server, or frontend.

---

## 🎨 Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS v4    |
| Icons     | Lucide React                        |
| HTTP      | Axios                               |
| Backend   | Node.js, Express 5                  |
| Storage   | In-memory (→ MySQL ready)           |
| ID gen    | UUID v4                             |

---

## 📋 Features

- **Dashboard** — Live stats cards (total, pending, in-progress, resolved), category breakdown bars, recent complaints grid
- **Submit Complaint** — Validated form with real-time character count and success screen
- **Admin Panel** — Search + filter by status/category, inline edit/delete, status update modal with admin remarks
- **Responsive** — Mobile-friendly layout with Tailwind CSS

---

*Built for rapid prototyping with a clear path to production. 🚀*
