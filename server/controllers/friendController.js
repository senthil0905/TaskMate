const pool = require("../config/db");

// ======================================
// GET ALL FRIENDS & REQUESTS
// ======================================
exports.getFriends = async (req, res) => {
    try {
        const userId = req.user.user_id;

        // 1. Get Friends list
        const [friends] = await pool.query(
            `SELECT
                f.friend_id,
                u.user_id,
                u.name,
                u.email,
                u.profile_image
             FROM friends f
             JOIN users u ON f.friend_user_id = u.user_id
             WHERE f.user_id = ?`,
            [userId]
        );

        // 2. Get Incoming Requests
        const [incoming] = await pool.query(
            `SELECT
                r.request_id,
                u.user_id,
                u.name,
                u.email,
                u.profile_image,
                r.created_at
             FROM friend_requests r
             JOIN users u ON r.sender_id = u.user_id
             WHERE r.receiver_id = ? AND r.status = 'Pending'`,
            [userId]
        );

        // 3. Get Outgoing Requests
        const [outgoing] = await pool.query(
            `SELECT
                r.request_id,
                u.user_id,
                u.name,
                u.email,
                u.profile_image,
                r.created_at
             FROM friend_requests r
             JOIN users u ON r.receiver_id = u.user_id
             WHERE r.sender_id = ? AND r.status = 'Pending'`,
            [userId]
        );

        res.json({
            success: true,
            friends,
            incomingRequests: incoming,
            outgoingRequests: outgoing
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ======================================
// SEND FRIEND REQUEST
// ======================================
exports.sendFriendRequest = async (req, res) => {
    try {
        const sender_id = req.user.user_id;
        const { receiver_id } = req.body;

        if (!receiver_id) {
            return res.status(400).json({
                success: false,
                message: "Receiver ID is required."
            });
        }

        if (sender_id == receiver_id) {
            return res.status(400).json({
                success: false,
                message: "You cannot send a friend request to yourself."
            });
        }

        // Check if already friends
        const [friends] = await pool.query(
            "SELECT * FROM friends WHERE user_id = ? AND friend_user_id = ?",
            [sender_id, receiver_id]
        );
        if (friends.length > 0) {
            return res.status(400).json({
                success: false,
                message: "You are already friends."
            });
        }

        // Check if request already pending (either direction)
        const [existing] = await pool.query(
            `SELECT * FROM friend_requests
             WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?))
             AND status = 'Pending'`,
            [sender_id, receiver_id, receiver_id, sender_id]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Friend request already sent or pending."
            });
        }

        await pool.query(
            "INSERT INTO friend_requests (sender_id, receiver_id) VALUES (?, ?)",
            [sender_id, receiver_id]
        );
        // Create notification for receiver
        const [insertResult] = await pool.query(
            "SELECT name FROM users WHERE user_id = ?",
            [sender_id]
        );
        const senderName = insertResult[0]?.name || 'Someone';
        const [newReq] = await pool.query(
            "SELECT request_id FROM friend_requests WHERE sender_id = ? AND receiver_id = ? ORDER BY request_id DESC LIMIT 1",
            [sender_id, receiver_id]
        );
        const requestId = newReq[0]?.request_id;
        await pool.query(
            "INSERT INTO notifications (user_id, type, message, reference_id) VALUES (?, ?, ?, ?)",
            [receiver_id, 'friend_request', `${senderName} sent you a friend request!`, requestId]
        );

        res.json({
            success: true,
            message: "Friend Request Sent Successfully"
        });



    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ======================================
// UPDATE FRIEND REQUEST (Accept / Reject)
// ======================================
exports.updateFriendRequest = async (req, res) => {
    try {
        const { id } = req.params; // request_id
        const { status } = req.body; // 'Accepted' or 'Rejected'
        const userId = req.user.user_id;

        if (status !== 'Accepted' && status !== 'Rejected') {
            return res.status(400).json({
                success: false,
                message: "Invalid status. Must be Accepted or Rejected."
            });
        }

        const [requests] = await pool.query(
            "SELECT * FROM friend_requests WHERE request_id = ?",
            [id]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Request Not Found"
            });
        }

        const request = requests[0];

        if (request.receiver_id != userId) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to update this request."
            });
        }

        await pool.query(
            "UPDATE friend_requests SET status = ? WHERE request_id = ?",
            [status, id]
        );

        if (status === 'Accepted') {
            // Add reciprocal friends
            await pool.query(
                "INSERT INTO friends (user_id, friend_user_id) VALUES (?, ?)",
                [request.sender_id, request.receiver_id]
            );
            await pool.query(
                "INSERT INTO friends (user_id, friend_user_id) VALUES (?, ?)",
                [request.receiver_id, request.sender_id]
            );
        }

        res.json({
            success: true,
            message: `Friend Request ${status}`
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ======================================
// DELETE FRIEND REQUEST (Cancel sent request)
// ======================================
exports.deleteFriendRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.user_id;

        const [requests] = await pool.query(
            "SELECT * FROM friend_requests WHERE request_id = ?",
            [id]
        );

        if (requests.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Request Not Found"
            });
        }

        const request = requests[0];

        // Only sender or receiver can delete/cancel a pending request
        if (request.sender_id != userId && request.receiver_id != userId) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized"
            });
        }

        await pool.query(
            "DELETE FROM friend_requests WHERE request_id = ?",
            [id]
        );

        res.json({
            success: true,
            message: "Friend Request Cancelled"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ======================================
// REMOVE FRIEND
// ======================================
exports.removeFriend = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { id } = req.params; // friend's user_id

        await pool.query(
            "DELETE FROM friends WHERE (user_id = ? AND friend_user_id = ?) OR (user_id = ? AND friend_user_id = ?)",
            [userId, id, id, userId]
        );

        res.json({
            success: true,
            message: "Friend Removed Successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ======================================
// SEARCH USERS
// ======================================
exports.searchUsers = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { q } = req.query;

        if (!q || !q.trim()) {
            return res.json({ success: true, users: [] });
        }

        const searchQuery = `%${q.trim()}%`;

        const [users] = await pool.query(
            `SELECT user_id, name, email, profile_image 
             FROM users 
             WHERE (name LIKE ? OR email LIKE ?) 
             AND user_id != ? 
             LIMIT 10`,
            [searchQuery, searchQuery, userId]
        );

        const usersWithStatus = await Promise.all(users.map(async (u) => {
            const [friends] = await pool.query(
                "SELECT * FROM friends WHERE user_id = ? AND friend_user_id = ?",
                [userId, u.user_id]
            );

            const [requests] = await pool.query(
                `SELECT request_id, sender_id, status 
                 FROM friend_requests 
                 WHERE ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?))
                 AND status = 'Pending'`,
                [userId, u.user_id, u.user_id, userId]
            );

            let relationship = 'none';
            let requestId = null;

            if (friends.length > 0) {
                relationship = 'friends';
            } else if (requests.length > 0) {
                const req = requests[0];
                relationship = req.sender_id == userId ? 'sent' : 'received';
                requestId = req.request_id;
            }

            return {
                ...u,
                relationship,
                requestId
            };
        }));

        res.json({
            success: true,
            users: usersWithStatus
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ======================================
// GET FRIEND PROGRESS & STREAKS (Profile Drawer details)
// ======================================
exports.getFriendProgress = async (req, res) => {
    try {
        const { userId } = req.params;

        const [rows] = await pool.query(
            `SELECT
              u.name,
              u.email,
              u.profile_image,
              (SELECT COUNT(*) FROM tasks WHERE user_id = u.user_id AND status = 'Completed') AS completedTasks,
              (SELECT COUNT(*) FROM habit_logs WHERE user_id = u.user_id AND completed = TRUE) AS completedHabits
             FROM users u
             WHERE u.user_id = ?`,
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        res.json({
            success: true,
            progress: rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};