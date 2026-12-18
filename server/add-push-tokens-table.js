const pool = require("./config/db");

async function addPushTokensTable() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS user_push_tokens (
                user_id INT PRIMARY KEY,
                token VARCHAR(500) NOT NULL,
                platform VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
            )
        `);
        console.log("✅ user_push_tokens table created/verified");
    } catch (error) {
        console.error("❌ Error creating push tokens table:", error);
    } finally {
        await pool.end();
    }
}

addPushTokensTable();