const pool = require("../config/db");

// ======================================
// CREATE HABIT
// ======================================
exports.createHabit = async (req, res) => {
    try {
        const {
            user_id,
            habit_name,
            description,
            target_days_per_week
        } = req.body;

        if (!user_id || !habit_name) {
            return res.status(400).json({
                success: false,
                message: "User ID and Habit Name are required"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO habits
      (user_id, habit_name, description, target_days_per_week)
      VALUES (?, ?, ?, ?)`,
            [
                user_id,
                habit_name,
                description || "",
                target_days_per_week || 7
            ]
        );

        res.status(201).json({
            success: true,
            message: "Habit Created Successfully",
            habitId: result.insertId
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
// GET ALL HABITS
// ======================================
exports.getHabits = async (req, res) => {
    try {

        const { userId } = req.params;

        const [habits] = await pool.query(
            `SELECT *
       FROM habits
       WHERE user_id = ?
       AND is_active = TRUE
       ORDER BY created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            habits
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
// UPDATE HABIT
// ======================================
exports.updateHabit = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            habit_name,
            description,
            target_days_per_week
        } = req.body;

        await pool.query(
            `UPDATE habits
       SET
       habit_name=?,
       description=?,
       target_days_per_week=?
       WHERE habit_id=?`,
            [
                habit_name,
                description,
                target_days_per_week,
                id
            ]
        );

        res.json({
            success: true,
            message: "Habit Updated Successfully"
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
// DELETE HABIT
// ======================================
exports.deleteHabit = async (req, res) => {

    try {

        const { id } = req.params;

        await pool.query(
            `UPDATE habits
       SET is_active = FALSE
       WHERE habit_id=?`,
            [id]
        );

        res.json({
            success: true,
            message: "Habit Deleted Successfully"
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
// CHECK HABIT
// ======================================
exports.checkHabit = async (req, res) => {

    try {

        const { id } = req.params;

        const { user_id, notes } = req.body;

        await pool.query(
            `INSERT INTO habit_logs
      (habit_id,user_id,log_date,completed,notes)
      VALUES (?, ?, CURDATE(), TRUE, ?)
      ON DUPLICATE KEY UPDATE
      completed = TRUE,
      notes = VALUES(notes)`,
            [
                id,
                user_id,
                notes || ""
            ]
        );

        res.json({
            success: true,
            message: "Habit Checked Successfully"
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
// HABIT HISTORY
// ======================================
exports.getHabitHistory = async (req, res) => {

    try {

        const { userId } = req.params;

        const [history] = await pool.query(
            `SELECT
      h.habit_name,
      hl.log_date,
      hl.completed,
      hl.notes
      FROM habit_logs hl
      JOIN habits h
      ON hl.habit_id = h.habit_id
      WHERE hl.user_id = ?
      ORDER BY hl.log_date DESC`,
            [userId]
        );

        res.json({
            success: true,
            history
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};