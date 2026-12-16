const express = require("express");
const router = express.Router();

const {
  register,
  login,
  forgotPassword,
  resetPassword
} = require("../controllers/authController");

// Test Route
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Auth Route is Working!"
  });
});

// Debug body parsing
router.post("/debug-body", (req, res) => {
  res.json({
    success: true,
    body: req.body,
    headers: req.headers
  });
});

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password", resetPassword);

// Register
router.post("/register", register);

// Login
router.post("/login", login);

module.exports = router;