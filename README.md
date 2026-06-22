# 🎨 FormCraft — Dynamic Form Builder

A full-stack dynamic form builder application inspired by Google Forms. Build beautiful forms, share them with respondents, and analyze collected responses.

## ✨ Features

- **Form Builder** — Visual editor with drag-and-drop field reordering
- **7 Field Types** — Short text, paragraph, multiple choice, checkboxes, dropdown, date, linear scale
- **Form Renderer** — Clean, responsive form for respondents to fill out
- **Response Dashboard** — Table view & summary charts for all submissions
- **CSV Export** — Download responses as CSV
- **Share Links** — Copy shareable form links
- **Premium UI** — Dark glassmorphism design with smooth animations

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express.js |
| Database | MongoDB (Mongoose) |
| Drag & Drop | @dnd-kit |
| Icons | Lucide React |
| Styling | Vanilla CSS with glassmorphism |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dynamic-form-builder
```

### 3. Run

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

## 📁 Project Structure

```
├── client/          # React frontend (Vite)
│   └── src/
│       ├── components/
│       │   ├── FormBuilder/    # Form creation UI
│       │   ├── FormRenderer/   # Form filling UI
│       │   ├── Dashboard/      # Forms list & responses
│       │   └── common/         # Shared components
│       ├── context/            # State management
│       ├── hooks/              # API helpers
│       └── utils/              # Field type registry
│
├── server/          # Express backend
│   ├── models/      # Mongoose schemas
│   ├── routes/      # API endpoints
│   ├── config/      # DB connection
│   └── middleware/   # Error handling
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/forms` | Create form |
| `GET` | `/api/forms` | List all forms |
| `GET` | `/api/forms/:id` | Get form |
| `PUT` | `/api/forms/:id` | Update form |
| `DELETE` | `/api/forms/:id` | Delete form |
| `POST` | `/api/forms/:id/submit` | Submit response |
| `GET` | `/api/forms/:id/submissions` | Get responses |
