const pool = require("../config/db");

// ======================================
// DASHBOARD
// ======================================
exports.getDashboard = async (req, res) => {
    try {
        const { userId } = req.params;

        const [[taskTotal]] = await pool.query(
            "SELECT COUNT(*) AS total FROM tasks WHERE user_id = ?",
            [userId]
        );

        const [[taskCompleted]] = await pool.query(
            "SELECT COUNT(*) AS completed FROM tasks WHERE user_id = ? AND status='Completed'",
            [userId]
        );

        const [[habitTotal]] = await pool.query(
            "SELECT COUNT(*) AS total FROM habits WHERE user_id = ? AND is_active = TRUE",
            [userId]
        );

        const [[habitCompleted]] = await pool.query(
            `SELECT COUNT(*) AS completed
       FROM habit_logs
       WHERE user_id = ?
       AND completed = TRUE
       AND log_date = CURDATE()`,
            [userId]
        );

        res.json({
            success: true,
            dashboard: {
                totalTasks: taskTotal.total,
                completedTasks: taskCompleted.completed,
                totalHabits: habitTotal.total,
                completedHabitsToday: habitCompleted.completed
            }
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

// ======================================
// WEEKLY STATS
// ======================================
exports.getWeeklyStats = async (req, res) => {
    try {

        const { userId } = req.params;

        const [rows] = await pool.query(
            `SELECT
        DATE(log_date) AS day,
        COUNT(*) AS completed
       FROM habit_logs
       WHERE user_id = ?
       AND completed = TRUE
       AND log_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY log_date
       ORDER BY log_date`,
            [userId]
        );

        res.json({
            success: true,
            weekly: rows
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};

// ======================================
// MONTHLY STATS
// ======================================
exports.getMonthlyStats = async (req, res) => {
    try {

        const { userId } = req.params;

        const [rows] = await pool.query(
            `SELECT
        DATE(log_date) AS day,
        COUNT(*) AS completed
       FROM habit_logs
       WHERE user_id = ?
       AND completed = TRUE
       AND MONTH(log_date)=MONTH(CURDATE())
       AND YEAR(log_date)=YEAR(CURDATE())
       GROUP BY log_date
       ORDER BY log_date`,
            [userId]
        );

        res.json({
            success: true,
            monthly: rows
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};

// ======================================
// CURRENT STREAK
// ======================================
exports.getCurrentStreak = async (req, res) => {
    try {

        const { userId } = req.params;

        const [rows] = await pool.query(
            `SELECT DISTINCT log_date
       FROM habit_logs
       WHERE user_id = ?
       AND completed = TRUE
       ORDER BY log_date DESC`,
            [userId]
        );

        let streak = 0;

        let current = new Date();
        current.setHours(0, 0, 0, 0);

        for (const row of rows) {

            const logDate = new Date(row.log_date);
            logDate.setHours(0, 0, 0, 0);

            const diff = Math.floor(
                (current - logDate) / (1000 * 60 * 60 * 24)
            );

            if (diff === streak) {
                streak++;
            } else {
                break;
            }

        }

        res.json({
            success: true,
            currentStreak: streak
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};

// ======================================
// ADVANCED STATS
// ======================================
exports.getAdvancedStats = async (req, res) => {
    try {
        const { userId } = req.params;
        const result = {};

        // 1. Task Completion & Priority Distribution
        const [tasks] = await pool.query(
            "SELECT priority, status FROM tasks WHERE user_id = ?",
            [userId]
        );
        let taskTotal = 0;
        let taskCompleted = 0;
        const priorityDistribution = { Low: 0, Medium: 0, High: 0 };
        tasks.forEach(t => {
            taskTotal++;
            if (t.status === 'Completed') taskCompleted++;
            if (priorityDistribution[t.priority] !== undefined) {
                priorityDistribution[t.priority]++;
            }
        });
        result.taskStats = { total: taskTotal, completed: taskCompleted };
        result.categoryDistribution = [
            { name: 'High', value: priorityDistribution.High, color: '#ef4444' },
            { name: 'Medium', value: priorityDistribution.Medium, color: '#f59e0b' },
            { name: 'Low', value: priorityDistribution.Low, color: '#10b981' }
        ];

        // 2. Productivity Trends (Last 7 days)
        const [habitLogs] = await pool.query(
            `SELECT DATE(log_date) as date, COUNT(*) as count 
             FROM habit_logs 
             WHERE user_id = ? AND completed = TRUE AND log_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
             GROUP BY DATE(log_date)`,
             [userId]
        );
        const [taskLogs] = await pool.query(
             `SELECT DATE(completed_at) as date, COUNT(*) as count
              FROM tasks
              WHERE user_id = ? AND status = 'Completed' AND completed_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
              GROUP BY DATE(completed_at)`,
              [userId]
        );

        const trends = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            
            const hLog = habitLogs.find(l => {
                const lDate = new Date(l.date);
                lDate.setMinutes(lDate.getMinutes() - lDate.getTimezoneOffset());
                return lDate.toISOString().split('T')[0] === dateStr;
            });
            const tLog = taskLogs.find(l => {
                const lDate = new Date(l.date);
                lDate.setMinutes(lDate.getMinutes() - lDate.getTimezoneOffset());
                return lDate.toISOString().split('T')[0] === dateStr;
            });
            
            trends.push({
                day: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()],
                tasks: tLog ? tLog.count : 0,
                habits: hLog ? hLog.count : 0
            });
        }
        result.trends = trends;

        // 3. Friend Comparison
        const [friends] = await pool.query(
            `SELECT f.friend_user_id, u.name 
             FROM friends f JOIN users u ON f.friend_user_id = u.user_id 
             WHERE f.user_id = ?`,
            [userId]
        );

        let friendComparison = [];
        friendComparison.push({ name: "You", tasks: taskCompleted });

        for (let i = 0; i < Math.min(friends.length, 3); i++) {
            const [[fTask]] = await pool.query(
                "SELECT COUNT(*) as completed FROM tasks WHERE user_id = ? AND status = 'Completed'",
                [friends[i].friend_user_id]
            );
            friendComparison.push({ name: friends[i].name.split(' ')[0], tasks: fTask.completed });
        }
        result.friendComparison = friendComparison;

        // 4. Streaks
        const [hRows] = await pool.query(
            `SELECT DISTINCT DATE(log_date) as log_date
             FROM habit_logs
             WHERE user_id = ? AND completed = TRUE
             ORDER BY log_date DESC`,
            [userId]
        );

        let streak = 0;
        let longestStreak = 0;
        let currentStreak = 0;
        let lastDate = null;

        for (let i = 0; i < hRows.length; i++) {
            const logDate = new Date(hRows[i].log_date);
            logDate.setHours(0,0,0,0);

            if (!lastDate) {
                const today = new Date();
                today.setHours(0,0,0,0);
                const diff = (today - logDate) / (1000 * 60 * 60 * 24);
                streak = 1;
                if (diff <= 1) currentStreak = 1;
            } else {
                const diff = (lastDate - logDate) / (1000 * 60 * 60 * 24);
                if (diff === 1) {
                    streak++;
                    if (currentStreak > 0) currentStreak = streak;
                } else {
                    streak = 1;
                }
            }
            if (streak > longestStreak) longestStreak = streak;
            lastDate = logDate;
        }
        result.habitStreaks = { current: currentStreak, longest: longestStreak };

        res.json({ success: true, stats: result });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};