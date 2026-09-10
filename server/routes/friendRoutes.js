const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getFriends,
  sendFriendRequest,
  updateFriendRequest,
  deleteFriendRequest,
  removeFriend,
  searchUsers,
  getFriendProgress
} = require("../controllers/friendController");

// Secure all routes with JWT Auth Middleware
router.use(authMiddleware);

// Friends routes
router.get("/", getFriends);
router.get("/search", searchUsers);
router.get("/progress/:userId", getFriendProgress);
router.post("/request", sendFriendRequest);
router.patch("/request/:id", updateFriendRequest);
router.delete("/request/:id", deleteFriendRequest);
router.delete("/:id", removeFriend);

module.exports = router;