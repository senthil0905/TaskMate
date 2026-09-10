const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  completeTask,
  toggleTaskStatus,
  getDashboardTasks
} = require("../controllers/taskController");

router.use(authMiddleware);

router.post("/", createTask);
router.get("/dashboard", authMiddleware, getDashboardTasks);

router.get("/:user_id", getTasks);

router.put("/:id", updateTask);

router.delete("/:id", deleteTask);

router.patch("/:id/status", toggleTaskStatus);

module.exports = router;