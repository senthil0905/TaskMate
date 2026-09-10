const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
    getDateData,
    saveNote,
    deleteNote,
    postDiscussion
} = require("../controllers/calendarController");

router.use(authMiddleware);

router.get("/:date", getDateData);
router.post("/notes", saveNote);
router.delete("/notes/:date", deleteNote);
router.post("/discussions", postDiscussion);

module.exports = router;
