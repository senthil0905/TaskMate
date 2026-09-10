const pool = require("../config/db");

// ======================================
// GET CALENDAR DATE DATA
// ======================================
exports.getDateData = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { date } = req.params;

        // 1. Get personal note
        const [personalNotes] = await pool.query(
            "SELECT note FROM calendar_notes WHERE user_id = ? AND date = ?",
            [userId, date]
        );
        const personalNote = personalNotes.length > 0 ? personalNotes[0].note : "";

        // 2. Get friend notes (only from active friends)
        const [friendNotes] = await pool.query(
            `SELECT u.name, SUBSTRING(u.name, 1, 1) as avatar, cn.note, cn.updated_at 
             FROM calendar_notes cn
             JOIN users u ON cn.user_id = u.user_id
             JOIN friends f ON cn.user_id = f.friend_user_id
             WHERE f.user_id = ? AND cn.date = ?`,
            [userId, date]
        );

        // Format timestamps for friend notes
        const formattedFriendNotes = friendNotes.map(fn => ({
            name: fn.name,
            avatar: fn.avatar,
            note: fn.note,
            time: new Date(fn.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        // 3. Get discussions
        const [discussions] = await pool.query(
            `SELECT u.name as sender, SUBSTRING(u.name, 1, 1) as avatar, cd.message, cd.created_at, cd.user_id 
             FROM calendar_discussions cd
             JOIN users u ON cd.user_id = u.user_id
             WHERE cd.date = ? 
             ORDER BY cd.created_at ASC`,
            [date]
        );

        // Format timestamps and assign "You" to own messages
        const formattedDiscussions = discussions.map(msg => ({
            sender: msg.user_id === userId ? "You" : msg.sender,
            avatar: msg.user_id === userId ? "Y" : msg.avatar,
            message: msg.message,
            time: new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        res.json({
            success: true,
            personalNote,
            friendNotes: formattedFriendNotes,
            discussions: formattedDiscussions
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ======================================
// SAVE PERSONAL NOTE
// ======================================
exports.saveNote = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { date, note } = req.body;

        if (!date || note === undefined) {
            return res.status(400).json({ success: false, message: "Date and note are required" });
        }

        // Insert or update note
        await pool.query(
            `INSERT INTO calendar_notes (user_id, date, note) 
             VALUES (?, ?, ?) 
             ON DUPLICATE KEY UPDATE note = VALUES(note)`,
            [userId, date, note]
        );

        res.json({ success: true, message: "Note saved successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ======================================
// DELETE PERSONAL NOTE
// ======================================
exports.deleteNote = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { date } = req.params;

        await pool.query(
            "DELETE FROM calendar_notes WHERE user_id = ? AND date = ?",
            [userId, date]
        );

        res.json({ success: true, message: "Note deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ======================================
// POST DISCUSSION MESSAGE
// ======================================
exports.postDiscussion = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { date, message } = req.body;

        if (!date || !message) {
            return res.status(400).json({ success: false, message: "Date and message are required" });
        }

        await pool.query(
            "INSERT INTO calendar_discussions (user_id, date, message) VALUES (?, ?, ?)",
            [userId, date, message]
        );

        res.json({ success: true, message: "Message posted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
