const pool = require("../config/db");
const bcrypt = require("bcryptjs");

// ======================================
// GET PROFILE
// ======================================
exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [users] = await pool.query(
            "SELECT user_id, name, email, profile_image, bio, created_at FROM users WHERE user_id = ?",
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({ success: true, user: users[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ======================================
// UPDATE PROFILE
// ======================================
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { name, email, bio, profile_image } = req.body;

        if (!name || !email) {
            return res.status(400).json({ success: false, message: "Name and email are required" });
        }

        // Check if email belongs to another user
        const [existing] = await pool.query("SELECT user_id FROM users WHERE email = ? AND user_id != ?", [email, userId]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: "Email is already in use by another account" });
        }

        await pool.query(
            "UPDATE users SET name = ?, email = ?, bio = ?, profile_image = ? WHERE user_id = ?",
            [name, email, bio, profile_image, userId]
        );

        res.json({ success: true, message: "Profile updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ======================================
// UPDATE PASSWORD
// ======================================
exports.updatePassword = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: "Both current and new passwords are required" });
        }

        const [users] = await pool.query("SELECT password FROM users WHERE user_id = ?", [userId]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const validPassword = await bcrypt.compare(currentPassword, users[0].password);
        if (!validPassword) {
            return res.status(400).json({ success: false, message: "Incorrect current password" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.query("UPDATE users SET password = ? WHERE user_id = ?", [hashedPassword, userId]);

        res.json({ success: true, message: "Password updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ======================================
// GET SETTINGS
// ======================================
exports.getSettings = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const [settings] = await pool.query(
            "SELECT * FROM user_settings WHERE user_id = ?",
            [userId]
        );

        if (settings.length === 0) {
            // Return default settings
            return res.json({
                success: true,
                settings: {
                    notif_friend_requests: true,
                    notif_task_updates: true,
                    notif_habit_reminders: true,
                    notif_general: true
                }
            });
        }

        res.json({ success: true, settings: settings[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ======================================
// UPDATE SETTINGS
// ======================================
exports.updateSettings = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { notif_friend_requests, notif_task_updates, notif_habit_reminders, notif_general } = req.body;

        const [settings] = await pool.query("SELECT * FROM user_settings WHERE user_id = ?", [userId]);

        if (settings.length === 0) {
            await pool.query(
                "INSERT INTO user_settings (user_id, notif_friend_requests, notif_task_updates, notif_habit_reminders, notif_general) VALUES (?, ?, ?, ?, ?)",
                [userId, notif_friend_requests, notif_task_updates, notif_habit_reminders, notif_general]
            );
        } else {
            await pool.query(
                "UPDATE user_settings SET notif_friend_requests = ?, notif_task_updates = ?, notif_habit_reminders = ?, notif_general = ? WHERE user_id = ?",
                [notif_friend_requests, notif_task_updates, notif_habit_reminders, notif_general, userId]
            );
        }

        res.json({ success: true, message: "Settings updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ======================================
// DELETE ACCOUNT
// ======================================
exports.deleteAccount = async (req, res) => {
    try {
        const userId = req.user.user_id;
        
        // Let ON DELETE CASCADE handle related records if properly configured, 
        // else we manually delete the user.
        await pool.query("DELETE FROM users WHERE user_id = ?", [userId]);

        res.json({ success: true, message: "Account deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
