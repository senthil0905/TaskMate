const pool = require("../config/db");

exports.getNotifications = async (req, res) => {
    try {
        const userId = req.user.user_id;

        // 1. Generate Task Reminders
        const [tasks] = await pool.query(
            "SELECT task_id, title FROM tasks WHERE user_id = ? AND status = 'Pending' AND due_date = CURDATE()",
            [userId]
        );
        for (const t of tasks) {
            const [exist] = await pool.query(
                "SELECT id FROM notifications WHERE user_id = ? AND type = 'task_reminder' AND reference_id = ?",
                [userId, t.task_id]
            );
            if (exist.length === 0) {
                await pool.query(
                    "INSERT INTO notifications (user_id, type, message, reference_id) VALUES (?, ?, ?, ?)",
                    [userId, 'task_reminder', `Task due today: ${t.title}`, t.task_id]
                );
            }
        }

        // 2. Generate Habit Reminders
        const [habits] = await pool.query(
            "SELECT habit_id, habit_name FROM habits WHERE user_id = ? AND is_active = 1",
            [userId]
        );
        for (const h of habits) {
            const [logs] = await pool.query(
                "SELECT log_id FROM habit_logs WHERE user_id = ? AND habit_id = ? AND completed = 1 AND DATE(log_date) = CURDATE()",
                [userId, h.habit_id]
            );
            if (logs.length === 0) {
                const [exist] = await pool.query(
                    "SELECT id FROM notifications WHERE user_id = ? AND type = 'habit_reminder' AND reference_id = ? AND DATE(created_at) = CURDATE()",
                    [userId, h.habit_id]
                );
                if (exist.length === 0) {
                    await pool.query(
                        "INSERT INTO notifications (user_id, type, message, reference_id) VALUES (?, ?, ?, ?)",
                        [userId, 'habit_reminder', `Don't forget your habit: ${h.habit_name}`, h.habit_id]
                    );
                }
            }
        }

        // 3. Friend Requests (Pending)
        const [friendReqs] = await pool.query(
            `SELECT fr.request_id, u.name 
             FROM friend_requests fr 
             JOIN users u ON fr.sender_id = u.user_id 
             WHERE fr.receiver_id = ? AND fr.status = 'pending'`,
            [userId]
        );
        for (const f of friendReqs) {
            const [exist] = await pool.query(
                "SELECT id FROM notifications WHERE user_id = ? AND type = 'friend_request' AND reference_id = ?",
                [userId, f.request_id]
            );
            if (exist.length === 0) {
                await pool.query(
                    "INSERT INTO notifications (user_id, type, message, reference_id) VALUES (?, ?, ?, ?)",
                    [userId, 'friend_request', `${f.name} sent you a friend request!`, f.request_id]
                );
            }
        }

        // 4. Fetch all notifications
        const [notifications] = await pool.query(
            "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC",
            [userId]
        );

        res.json({ success: true, notifications });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { id } = req.params;
        await pool.query("UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?", [id, userId]);
        res.json({ success: true, message: "Marked as read" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.user_id;
        await pool.query("UPDATE notifications SET is_read = TRUE WHERE user_id = ?", [userId]);
        res.json({ success: true, message: "All marked as read" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const [result] = await pool.query(
            "SELECT COUNT(*) as unread FROM notifications WHERE user_id = ? AND is_read = 0",
            [userId]
        );
        res.json({ success: true, unreadCount: result[0].unread });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
exports.deleteNotification = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { id } = req.params;
        await pool.query("DELETE FROM notifications WHERE id = ? AND user_id = ?", [id, userId]);
        res.json({ success: true, message: "Notification deleted" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

exports.registerPushToken = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { token } = req.body;
        
        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Push token is required"
            });
        }
        
        // Store or update push token
        await pool.query(
            `INSERT INTO user_push_tokens (user_id, token, platform, updated_at) 
             VALUES (?, ?, ?, NOW()) 
             ON DUPLICATE KEY UPDATE token = VALUES(token), platform = VALUES(platform), updated_at = NOW()`,
            [userId, token, req.body.platform || 'unknown']
        );
        
        res.json({ success: true, message: "Push token registered" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
