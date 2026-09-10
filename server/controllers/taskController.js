const pool = require("../config/db");

// ===============================
// Create Task
// ===============================
exports.createTask = async (req, res) => {
    try {
        const {
            user_id,
            title,
            description,
            priority,
            due_date
        } = req.body;

        if (!user_id || !title) {
            return res.status(400).json({
                success: false,
                message: "User ID and Title are required"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO tasks
      (user_id, title, description, priority, due_date)
      VALUES (?, ?, ?, ?, ?)`,
            [
                user_id,
                title,
                description,
                priority || "Medium",
                due_date
            ]
        );

        res.status(201).json({
            success: true,
            message: "Task Created Successfully",
            taskId: result.insertId
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ===============================
// Get My Tasks + Friends' Tasks
// ===============================
exports.getTasks = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [tasks] = await pool.query(
            `
            SELECT
                t.task_id,
                t.user_id,
                t.title,
                t.description,
                t.priority,
                t.due_date,
                t.status,
                t.completed_at,
                t.created_at,
                u.name AS owner_name
            FROM tasks t
            JOIN users u ON t.user_id = u.user_id
            WHERE
                t.user_id = ?
                OR t.user_id IN (
                    SELECT friend_user_id
                    FROM friends
                    WHERE user_id = ?
                )
            ORDER BY t.created_at DESC
            `,
            [userId, userId]
        );

        const formattedTasks = tasks.map(task => ({
            ...task,
            is_owner: task.user_id === userId
        }));

        res.json({
            success: true,
            tasks: formattedTasks
        });

    } catch (error) {
        console.error("Get tasks error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};
// ===============================
// Get Dashboard Tasks
// Own tasks + Friends' tasks
// ===============================
exports.getDashboardTasks = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const [tasks] = await pool.query(
            `
            SELECT
                t.task_id,
                t.user_id,
                t.title,
                t.description,
                t.priority,
                t.due_date,
                t.status,
                t.created_at,
                u.name AS owner_name
            FROM tasks t
            JOIN users u
                ON t.user_id = u.user_id
            WHERE
                t.user_id = ?
                OR t.user_id IN (
                    SELECT friend_user_id
                    FROM friends
                    WHERE user_id = ?
                )
            ORDER BY t.created_at DESC
            LIMIT 10
            `,
            [userId, userId]
        );
        console.log("Dashboard user ID:", userId);
        console.log("Dashboard tasks:", tasks);

        const formattedTasks = tasks.map(task => ({
            ...task,
            is_owner: task.user_id === userId
        }));

        res.json({
            success: true,
            tasks: formattedTasks
        });

    } catch (error) {
        console.error("Dashboard tasks error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ===============================
// Update Task
// ===============================
exports.updateTask = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            title,
            description,
            priority,
            due_date
        } = req.body;

        await pool.query(
            `UPDATE tasks
       SET title=?,
           description=?,
           priority=?,
           due_date=?
       WHERE task_id=?`,
            [
                title,
                description,
                priority,
                due_date,
                id
            ]
        );

        res.json({
            success: true,
            message: "Task Updated"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};

// ===============================
// Delete Task
// ===============================
exports.deleteTask = async (req, res) => {

    try {

        const { id } = req.params;

        await pool.query(
            "DELETE FROM tasks WHERE task_id=?",
            [id]
        );

        res.json({
            success: true,
            message: "Task Deleted"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};

// ===============================
// Complete Task
// ===============================
exports.completeTask = async (req, res) => {

    try {

        const { id } = req.params;

        await pool.query(
            `UPDATE tasks
       SET status='Completed',
           completed_at=NOW()
       WHERE task_id=?`,
            [id]
        );

        res.json({
            success: true,
            message: "Task Completed"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};

// ===============================
// Toggle Task Status
// ===============================
exports.toggleTaskStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query(
            "SELECT status FROM tasks WHERE task_id = ?",
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Task Not Found"
            });
        }
        const currentStatus = rows[0].status;
        const nextStatus = currentStatus === "Completed" ? "Pending" : "Completed";
        const completedAt = nextStatus === "Completed" ? new Date() : null;
        await pool.query(
            `UPDATE tasks
             SET status = ?, completed_at = ?
             WHERE task_id = ?`,
            [nextStatus, completedAt, id]
        );
        res.json({
            success: true,
            message: `Task status updated to ${nextStatus}`,
            status: nextStatus
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};