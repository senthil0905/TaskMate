const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createHabit,
  getHabits,
  updateHabit,
  deleteHabit,
  checkHabit,
  getHabitHistory
} = require("../controllers/habitController");

router.use(authMiddleware);

router.post("/", createHabit);

router.get("/history/:userId", getHabitHistory);

router.get("/:userId", getHabits);

router.put("/:id", updateHabit);

router.delete("/:id", deleteHabit);

router.post("/:id/check", checkHabit);

module.exports = router;