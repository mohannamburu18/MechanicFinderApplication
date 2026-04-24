# 🔧 MechaFind — Mechanic Finder

A production-ready MERN stack web application to find, review, and book trusted mechanics near you.

![MERN](https://img.shields.io/badge/Stack-MERN-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue) ![Node](https://img.shields.io/badge/Node-18+-green)

---

## ✨ Features

### Core
- 🔐 **JWT Authentication** with role-based access (User / Mechanic / Admin)
- 🗺️ **Live maps** via Leaflet + OpenStreetMap (no API key needed)
- 📍 **"Near me"** geolocation with distance-based filtering
- ⭐ **Review & rating** system with auto-computed averages
- 📅 **Booking system** with status tracking (pending → confirmed → completed)
- ❤️ **Favorites** — save mechanics for later
- 🌙 **Dark mode** toggle with persistence
- 📊 **Admin analytics dashboard** with Chart.js (bookings over time, status distribution, user roles)
- 🔍 **Search, filters, and pagination**
- 📱 **Fully responsive** mobile-first UI
- 🔔 **Real-time notifications** via Socket.io
- 🖼️ **Image uploads** (Cloudinary optional, local fallback built-in)

### Tech Stack
| Layer    | Tech                                                              |
|----------|-------------------------------------------------------------------|
| Frontend | React 18 + Vite, Tailwind CSS, React Router, Formik + Yup, Axios, Leaflet, Chart.js, React Toastify |
| Backend  | Node.js, Express, Mongoose, JWT, bcryptjs, Multer, Socket.io      |
| Database | MongoDB (Atlas or local)                                          |
| Deploy   | Vercel (frontend) + Render (backend) + MongoDB Atlas              |

---

## 📁 Project Structure

```
mechafind/
├── backend/
│   ├── config/          # DB & Cloudinary config
│   ├── controllers/     # auth, mechanic, review, booking, admin, notification
│   ├── models/          # User, Mechanic, Review, Booking, Notification
│   ├── routes/          # All route files
│   ├── middleware/      # auth, errorHandler, upload
│   ├── utils/           # generateToken, distance (Haversine)
│   ├── server.js        # Express + Socket.io entrypoint
│   ├── seed.js          # Demo data seeder
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/  # Navbar, Footer, MechanicCard, MapView, StarRating, etc.
    │   ├── pages/       # Home, Login, Register, Dashboards, Booking, etc.
    │   ├── context/     # AuthContext, ThemeContext
    │   ├── utils/       # api.js (axios), socket.js
    │   ├── App.jsx      # Router
    │   └── main.jsx
    ├── tailwind.config.js
    ├── vite.config.js
    └── index.html
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and **npm**
- **MongoDB** — either install locally or use a free [MongoDB Atlas](https://www.mongodb.com/atlas/database) cluster

### 1️⃣ Clone / unzip and install

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env — at minimum set MONGO_URI and JWT_SECRET

# Frontend
cd ../frontend
npm install
cp .env.example .env
```

### 2️⃣ Seed demo data (optional but recommended)

```bash
cd backend
node seed.js
```

This creates:
| Role     | Email                    | Password |
|----------|--------------------------|----------|
| Admin    | admin@mechafind.com      | admin123 |
| User     | user@mechafind.com       | user123  |
| Mechanic | ravi@mechafind.com       | mech123  |

Plus 6 demo mechanics across Hyderabad. (Other mechanic accounts: `suresh@`, `arjun@`, `ali@`, `vikram@`, `karthik@` — all with password `mech123`.)

### 3️⃣ Run the app

```bash
# Terminal 1 - backend
cd backend
npm run dev        # or: npm start

# Terminal 2 - frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

---

## ⚙️ Environment Variables

### `backend/.env`
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/mechafind
JWT_SECRET=change_this_to_something_secure
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173

# Optional — Cloudinary (falls back to local storage if omitted)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 📡 API Endpoints

### Auth
| Method | Route                          | Access  |
|--------|--------------------------------|---------|
| POST   | `/api/auth/register`           | Public  |
| POST   | `/api/auth/login`              | Public  |
| GET    | `/api/auth/me`                 | Private |
| PUT    | `/api/auth/profile`            | Private |
| POST   | `/api/auth/favorites/:mechanicId` | Private |

### Mechanics
| Method | Route                    | Access  |
|--------|--------------------------|---------|
| GET    | `/api/mechanics`         | Public (supports `?search=&specialization=&minRating=&lat=&lng=&maxDistance=&page=&sortBy=`) |
| GET    | `/api/mechanics/:id`     | Public  |
| POST   | `/api/mechanics`         | Private |
| PUT    | `/api/mechanics/:id`     | Owner/Admin |
| DELETE | `/api/mechanics/:id`     | Owner/Admin |
| GET    | `/api/mechanics/me/profile` | Private |

### Reviews
| Method | Route                        | Access  |
|--------|------------------------------|---------|
| POST   | `/api/reviews`               | Private |
| GET    | `/api/reviews/:mechanicId`   | Public  |
| PUT    | `/api/reviews/:id`           | Owner   |
| DELETE | `/api/reviews/:id`           | Owner/Admin |

### Bookings
| Method | Route                     | Access  |
|--------|---------------------------|---------|
| POST   | `/api/bookings`           | Private |
| GET    | `/api/bookings/user`      | Private |
| GET    | `/api/bookings/mechanic`  | Mechanic/Admin |
| PUT    | `/api/bookings/:id`       | Private |
| DELETE | `/api/bookings/:id`       | Private |

### Admin
| Method | Route                           | Access |
|--------|---------------------------------|--------|
| GET    | `/api/admin/stats`              | Admin  |
| GET    | `/api/admin/users`              | Admin  |
| DELETE | `/api/admin/users/:id`          | Admin  |
| PUT    | `/api/admin/mechanics/:id/verify` | Admin  |
| GET    | `/api/admin/bookings`           | Admin  |

### Other
- `POST /api/upload` — image upload (multipart/form-data, field name `image`)
- `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all`

---

## 🗺️ Maps

This project uses **Leaflet + OpenStreetMap** by default — zero API keys required, works out of the box. If you prefer Google Maps, swap the `TileLayer` in `frontend/src/components/MapView.jsx`.

---

## 🚢 Deployment

### Frontend → Vercel
1. Push to GitHub
2. Import repo in Vercel, set **Root Directory** = `frontend`
3. Add env vars: `VITE_API_URL`, `VITE_SOCKET_URL` (pointing to your deployed backend)
4. Deploy

### Backend → Render
1. Create a new **Web Service** on Render
2. **Root Directory**: `backend`, **Build**: `npm install`, **Start**: `npm start`
3. Add all env vars from `backend/.env`
4. Set `CLIENT_URL` to your Vercel frontend URL

### Database → MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas/database)
2. Network Access → allow `0.0.0.0/0` (or restrict to Render IPs)
3. Copy connection string → set as `MONGO_URI` in Render

---

## 🧪 Demo Flow

1. **Visit homepage** → browse featured mechanics
2. **Login as `user@mechafind.com / user123`**
3. **Search mechanics** with filters, toggle map view, click **"Near Me"**
4. **Open a mechanic's profile** → read reviews, view location on map
5. **Book a service** → check your dashboard
6. **Login as `ravi@mechafind.com / mech123`** → see incoming booking, confirm/complete it
7. **Login as `admin@mechafind.com / admin123`** → view analytics, manage users, verify mechanics

---

## 📄 License

MIT — free to use and modify.

---

Built with ❤️ using the MERN stack.
