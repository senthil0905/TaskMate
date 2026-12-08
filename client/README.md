# TaskMate Web Client 🌐

React 19 + Vite 8 + TailwindCSS 4 front-end for the TaskMate application.

## Features

- **Dashboard** — Overview of tasks, habits, stats, and upcoming items
- **Task Management** — Full CRUD with priorities, due dates, filtering, sorting
- **Habit Tracker** — Create habits, log daily completion, view streaks
- **Calendar** — Daily notes & friend discussions per date
- **Statistics** — Interactive charts (Recharts) for daily/weekly progress
- **Profile & Settings** — User profile, notification preferences, theme toggle
- **Authentication** — JWT-based login/register with protected routes
- **Responsive Design** — Mobile-first with TailwindCSS

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 19 |
| Build Tool | Vite 8 |
| Styling | TailwindCSS 4 (PostCSS + Vite plugin) |
| Animations | Framer Motion 12 |
| Charts | Recharts 3 |
| HTTP Client | Axios 1.19 |
| Icons | Lucide React |
| Routing | React Router DOM 7 |
| State | React Context + Hooks |
| Linting | ESLint 10 + React Hooks/Refresh plugins |

## Project Structure

```
client/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── ui/             # Base UI (Button, Input, Card, Modal, etc.)
│   │   ├── layout/         # Layout components (Navbar, Sidebar, Footer)
│   │   ├── charts/         # Chart wrappers (LineChart, BarChart, PieChart)
│   │   └── forms/          # Form components
│   ├── pages/              # Page-level components
│   │   ├── Auth/           # Login, Register
│   │   ├── Dashboard.jsx   # Main dashboard
│   │   ├── Tasks.jsx       # Task management
│   │   ├── Habits.jsx      # Habit tracking
│   │   ├── Calendar.jsx    # Calendar notes/discussions
│   │   ├── Statistics.jsx  # Charts & analytics
│   │   ├── Profile.jsx     # User profile
│   │   └── Settings.jsx    # App settings
│   ├── services/           # API layer
│   │   └── api.js          # Axios instance + endpoint methods
│   ├── context/            # React Context providers
│   │   ├── AuthContext.jsx # Authentication state
│   │   └── ThemeContext.jsx # Dark/light theme
│   ├── hooks/              # Custom hooks
│   ├── utils/              # Helper functions
│   ├── App.jsx             # Root component + routing
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles + Tailwind imports
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- Backend server running on `http://localhost:5000`

### Installation

```bash
cd client
npm install
```

### Environment Variables

Create `.env` file (optional - uses defaults):

```env
VITE_API_URL=http://localhost:5000/api
```

### Development

```bash
npm run dev
```

Opens at `http://localhost:5173` with HMR.

### Production Build

```bash
npm run build
```

Outputs to `dist/` folder. Preview with `npm run preview`.

### Linting

```bash
npm run lint
```

## Key Implementation Details

### API Service (`src/services/api.js`)

Centralized Axios instance with:
- Base URL from `VITE_API_URL`
- Auto-attaches JWT token from localStorage
- Response interceptors for 401 handling (auto logout)
- Methods for all endpoints: auth, tasks, habits, friends, stats, calendar, notifications, settings

### Authentication Flow

1. User logs in → JWT stored in `localStorage` + `AuthContext`
2. `PrivateRoute` wrapper protects authenticated pages
3. Token auto-refreshed on API calls (handled by interceptor)
4. Logout clears storage + redirects to `/login`

### State Management

- **AuthContext**: User data, login/logout/register methods, loading states
- **ThemeContext**: Dark/light mode persistence in localStorage
- **Local component state**: Form inputs, UI toggles, filters

### Styling Approach

- TailwindCSS 4 with CSS-first config (`@import "tailwindcss"` in `index.css`)
- Custom design tokens for colors, spacing, shadows
- Framer Motion for page transitions & micro-interactions
- Responsive breakpoints: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px)

### Chart Components

Located in `src/components/charts/`:
- `LineChart.jsx` — Daily/weekly trends
- `BarChart.jsx` — Completion comparisons
- `PieChart.jsx` — Task/habit distribution
- `StreakChart.jsx` — Habit streak visualization

All use Recharts with consistent theming (CSS variables).

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint on all source files |

## Deployment

### Vercel / Netlify / Render

1. Connect repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variable: `VITE_API_URL=https://your-api-domain.com/api`

### Docker (Example)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
```

## Browser Support

- Chrome 100+
- Firefox 100+
- Safari 15+
- Edge 100+

## Related

- [Server API](../server/README.md) — Backend documentation
- [Mobile App](../mobile/README.md) — React Native app
- [Main Project README](../README.md) — Full project overview