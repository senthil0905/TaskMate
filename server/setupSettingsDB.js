const pool = require("./config/db");

async function setupDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_settings (
        user_id INT PRIMARY KEY,
        notif_friend_requests BOOLEAN DEFAULT TRUE,
        notif_task_updates BOOLEAN DEFAULT TRUE,
        notif_habit_reminders BOOLEAN DEFAULT TRUE,
        notif_general BOOLEAN DEFAULT TRUE,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      )
    `);
    console.log("user_settings table created successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Error creating table:", error);
    process.exit(1);
  }
}

setupDB();
