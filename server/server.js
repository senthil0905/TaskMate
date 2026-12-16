const express = require("express");
const cors = require("cors");
require("dotenv").config();


const app = express();

// Trust proxy for Render/Cloudflare
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json({ limit: '10mb', strict: false }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Raw body parser for debugging
app.use((req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      console.log(`[RAW ${req.method}] ${req.path}`, data);
      if (data && !req.body) {
        try {
          req.body = JSON.parse(data);
        } catch (e) {
          console.log('Failed to parse JSON:', e.message);
        }
      }
      next();
    });
  } else {
    next();
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Import Routes
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const habitRoutes = require("./routes/habitRoutes");
const friendRoutes = require("./routes/friendRoutes");
const statsRoutes = require("./routes/statsRoutes");
const calendarRoutes = require("./routes/calendarRoutes");
const userRoutes = require("./routes/userRoutes");
const notificationRoutes = require("./routes/notificationRoutes");


// Default Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 TaskMate API is Running"
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/habits", habitRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/user", userRoutes);
app.use("/api/notifications", notificationRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found"
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
  console.log(`✅ Server Running on ${HOST}:${PORT}`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Network: http://10.135.85.115:${PORT}`);
});