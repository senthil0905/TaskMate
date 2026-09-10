const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getDashboard,
  getWeeklyStats,
  getMonthlyStats,
  getCurrentStreak,
  getAdvancedStats
} = require("../controllers/statsController");

router.use(authMiddleware);

router.get("/dashboard/:userId", getDashboard);

router.get("/weekly/:userId", getWeeklyStats);

router.get("/monthly/:userId", getMonthlyStats);

router.get("/streak/:userId", getCurrentStreak);

router.get("/advanced/:userId", getAdvancedStats);

module.exports = router;