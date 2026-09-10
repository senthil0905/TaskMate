const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

const {
    getProfile,
    updateProfile,
    updatePassword,
    getSettings,
    updateSettings,
    deleteAccount
} = require("../controllers/userController");

router.use(authMiddleware);

router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.put("/password", updatePassword);

router.get("/settings", getSettings);
router.put("/settings", updateSettings);
router.delete("/account", deleteAccount);

module.exports = router;
