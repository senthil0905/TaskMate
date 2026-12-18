# TaskMate 🎯

A full-stack **Task & Habit Management Application** built with the MERN stack (MySQL, Express, React, Node.js) + React Native mobile app. Organize tasks, build habits, track progress, collaborate with friends, and visualize your productivity with beautiful statistics.

---

## ✨ Features

### Core Functionality
- **Task Management** — Create, edit, delete tasks with priorities (Low/Medium/High), due dates, and completion tracking
- **Habit Tracking** — Build daily/weekly habits with streak counting, target days per week, and completion logs
- **Calendar Notes & Discussions** — Add daily notes and discuss with friends on specific dates
- **Friend System** — Send/accept friend requests, view friends' progress, collaborate

### Analytics & Insights
- **Daily Stats** — Auto-calculated completion percentages for tasks & habits
- **Weekly Reports** — Aggregated weekly summaries with completion rates
- **Streaks** — Current & best streaks for habit consistency
- **Visual Charts** — Interactive charts (Recharts) for progress visualization

### Social & Notifications
- **Real-time Notifications** — Friend requests, task updates, habit reminders
- **User Profiles** — Customizable profiles with bio and avatar
- **Settings** — Granular notification preferences

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend (Web)** | React 19 + Vite 8 + TailwindCSS 4 + Framer Motion + Recharts |
| **Backend** | Node.js + Express 5 + MySQL 8 (mysql2) + JWT Auth + bcryptjs |
| **Mobile** | React Native 0.88 + Expo 58 + React Navigation 7 + AsyncStorage + @react-native-community/datetimepicker + expo-notifications |
| **Desktop** | Electron 28 + Vite + Electron Builder (Windows, macOS, Linux) |
| **Database** | MySQL 8.0 (13 tables, fully normalized) |
| **API** | RESTful with Axios on all clients |

---

## 📁 Project Structure

```
TaskMate/
├── client/                 # React Web App (Vite)
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components (Login, Dashboard, Tasks, Habits, Calendar, Statistics, Profile, Settings)
│   │   ├── services/       # API service layer (axios)
│   │   └── context/        # React Context (Auth, Theme)
│   └── package.json

├── server/                 # Express API Server
│   ├── config/             # DB connection, env config
│   ├── controllers/        # Route handlers (auth, tasks, habits, friends, calendar, stats, notifications, settings)
│   ├── middleware/         # Auth verification, error handling
│   ├── routes/             # API route definitions
│   ├── server.js           # Entry point
│   └── package.json

├── mobile/                 # React Native App (Expo)
│   ├── src/
│   │   ├── screens/        # Screens (Login, Tasks, Habits, Calendar, Statistics, Profile, Settings)
│   │   ├── context/        # AuthContext
│   │   ├── config/         # API config
│   │   ├── components/     # Shared components
│   │   └── navigation/     # Navigation setup
│   ├── app.json
│   └── package.json

├── desktop/                # Electron Desktop App
│   ├── main.js             # Main Electron process
│   ├── preload.js          # Secure IPC bridge
│   ├── package.json        # Desktop app config & build
│   ├── assets/             # Icons & resources
│   └── .gitignore

├── document/               # Screenshots & Design Assets (Pre-implementation)
│   ├── db.png              # Database schema diagram
│   ├── h.png               # Home/Dashboard design
│   ├── statics.png         # Statistics/Charts design
│   ├── tc.png              # Task/Calendar design
│   └── Screenshot_2026-12-08-09-59-42-73_*.jpg  # Mobile app designs

├── taskmate_schema.sql     # Complete MySQL schema dump
├── .gitignore
└── README.md
```

---

## 🗄 Database Schema (13 Tables)

The schema is fully normalized with proper foreign keys and cascading deletes.

| Table | Purpose |
|-------|---------|
| `users` | Core user accounts (name, email, password hash, profile_image, bio) |
| `tasks` | Task items (title, description, priority, status, due_date) |
| `habits` | Habit definitions (name, description, target_days_per_week, is_active) |
| `habit_logs` | Daily habit completion logs (date, completed, notes) |
| `daily_stats` | Aggregated daily stats (tasks/habits totals, completion %) |
| `weekly_reports` | Weekly summaries (completion_rate, tasks_completed, habits_completed) |
| `streaks` | Habit streak tracking (current_streak, best_streak, last_completed_date) |
| `notifications` | System notifications (type, message, is_read, reference_id) |
| `user_settings` | Notification preferences (friend_requests, task_updates, habit_reminders, general) |
| `friend_requests` | Pending friend requests (sender, receiver, status) |
| `friends` | Accepted friendships (user_id, friend_user_id) |
| `friend_connections` | Connection status tracking |
| `calendar_notes` | Daily personal notes (unique per user per date) |
| `calendar_discussions` | Daily discussion messages with friends |

> **Schema Diagram:** ![Database Schema](document/db.png)

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ 
- **MySQL** 8.0+
- **npm** or **yarn**
- **Expo CLI** (`npm install -g @expo/cli`) for mobile

---

### 1. Database Setup

```bash
# Create database and import schema
mysql -u root -p < taskmate_schema.sql
```

Or manually:
```sql
CREATE DATABASE taskmate CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE taskmate;
SOURCE taskmate_schema.sql;
```

---

### 2. Server Setup

```bash
cd server
npm install

# Create .env file
cp .env.example .env  # (create this file with your config)
```

**Required `.env` variables:**
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=taskmate
DB_PORT=3306

JWT_SECRET=your_super_secure_jwt_secret_key
JWT_EXPIRES_IN=7d

PORT=5000
NODE_ENV=development

# Optional: Frontend URL for CORS
CLIENT_URL=http://localhost:5173
```

```bash
npm run dev    # Development with nodemon
# OR
npm start      # Production
```

Server runs at `http://localhost:5000`

---

### 3. Client (Web) Setup

```bash
cd client
npm install
npm run dev
```

Web app runs at `http://localhost:5173`

---

### 4. Mobile App Setup

```bash
cd mobile
npm install
npx expo start
```

Scan QR code with **Expo Go** app (iOS/Android) or run on emulator:
- `npm run android`
- `npm run ios`
- `npm run web`

---

### 5. Desktop App Setup

```bash
cd desktop
npm install

# Development (runs Vite + Electron concurrently)
npm run dev

# Build for production
npm run build

# Build unpacked (for testing)
npm run build:dir

# Preview production build
npm run preview
```

**Platform-specific builds:**
```bash
# Windows (NSIS installer)
npm run build -- --win

# macOS (DMG)
npm run build -- --mac

# Linux (AppImage)
npm run build -- --linux
```

**Requirements:**
- Node.js 18+
- The web client must be built first (`cd ../client && npm run build`)
- For development: runs Vite dev server + Electron with hot reload

---

## 📱 Screenshots (Pre-Implementation Designs)

### Database Schema
![Database Schema](document/db.png)

### Dashboard / Home
![Home Design](document/h.png)

### Statistics & Charts
![Statistics](document/statics.png)

### Tasks & Calendar
![Tasks Calendar](document/tc.png)

### Mobile App Designs
![Mobile Screenshot](document/Screenshot_2026-12-08-09-59-42-73_f73b71075b1de7323614b647fe394240.jpg)

---

## 🔌 API Endpoints Summary

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/profile` | Update profile |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (with filters) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PUT | `/api/tasks/:id/complete` | Toggle completion |

### Habits
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/habits` | Get all habits |
| POST | `/api/habits` | Create habit |
| PUT | `/api/habits/:id` | Update habit |
| DELETE | `/api/habits/:id` | Delete habit |
| POST | `/api/habits/:id/log` | Log habit completion |

### Friends
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/friends` | Get friends list |
| POST | `/api/friends/request` | Send friend request |
| PUT | `/api/friends/request/:id` | Accept/Reject request |
| DELETE | `/api/friends/:id` | Remove friend |

### Statistics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats/daily` | Get daily stats |
| GET | `/api/stats/weekly` | Get weekly reports |
| GET | `/api/stats/streaks` | Get streak data |

### Calendar
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/calendar/notes` | Get notes for date range |
| POST | `/api/calendar/notes` | Create/update note |
| GET | `/api/calendar/discussions` | Get discussions |
| POST | `/api/calendar/discussions` | Post discussion message |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get user notifications |
| PUT | `/api/notifications/:id/read` | Mark as read |
| PUT | `/api/notifications/read-all` | Mark all as read |

### Settings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings` | Get notification settings |
| PUT | `/api/settings` | Update settings |

---

## 🔐 Authentication

All protected routes require **Bearer Token** in Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Token expires in 7 days (configurable via `JWT_EXPIRES_IN`).

---

## 🧪 Development Notes

### Running All Services Concurrently

Use a process manager like `concurrently` or run in separate terminals:

```bash
# Terminal 1 - Server
cd server && npm run dev

# Terminal 2 - Client (Web)
cd client && npm run dev

# Terminal 3 - Mobile
cd mobile && npx expo start

# Terminal 4 - Desktop (Electron)
cd desktop && npm run dev
```

**Quick start (all in one):** The desktop `npm run dev` command automatically starts both the Vite dev server and Electron concurrently.

### Database Migrations

Schema changes should be tracked in `taskmate_schema.sql`. For incremental changes, create migration files in `server/migrations/` (not yet implemented).

### Environment-Specific Configs

- Development: `.env` (local)
- Production: Set env vars on hosting platform (Railway, Render, Vercel, etc.)

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style
- ESLint + Prettier configured in each app
- Run `npm run lint` before committing
- Follow existing component/route patterns

---

## 📄 License

MIT License - see [LICENSE](LICENSE) for details (to be added).

---

## 👨‍💻 Author

**Senthil** — [@senthil0905](https://github.com/senthil0905)

Project Link: [https://github.com/senthil0905/TaskMate](https://github.com/senthil0905/TaskMate)

---

## 🙏 Acknowledgments

- [React](https://react.dev/) & [Vite](https://vitejs.dev/)
- [Express](https://expressjs.com/) & [Node.js](https://nodejs.org/)
- [Expo](https://expo.dev/) & [React Native](https://reactnative.dev/)
- [TailwindCSS](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/)
- [Recharts](https://recharts.org/) for beautiful charts
- [MySQL](https://www.mysql.com/) for reliable data storage