const express = require("express");
const cors = require("cors");
require("dotenv").config();


const app = express();

// Trust proxy for Render/Cloudflare
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json({ limit: '10mb', strict: false }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Debug middleware to log raw body
app.use((req, res, next) => {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => {
      const rawBody = Buffer.concat(chunks).toString('utf8');
      console.log(`[${req.method}] ${req.path} - Raw Body:`, rawBody);
      console.log(`[${req.method}] ${req.path} - Parsed Body:`, req.body);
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

// JSON parsing error handler - must come after express.json()
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error('[JSON Parse Error]', err.message);
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }
  next(err);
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