/**
 * Add password_resets table to TiDB Cloud
 * Run: node add-password-resets-table.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function addTable() {
  console.log('🔌 Connecting to TiDB Cloud...');
  
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
  });

  console.log('✅ Connected!');

  const sql = `
    CREATE TABLE IF NOT EXISTS password_resets (
      reset_id int NOT NULL AUTO_INCREMENT,
      user_id int NOT NULL,
      token varchar(255) NOT NULL,
      expires_at timestamp NOT NULL,
      used tinyint(1) DEFAULT '0',
      created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (reset_id),
      UNIQUE KEY token (token),
      KEY user_id (user_id),
      KEY expires_at (expires_at),
      CONSTRAINT password_resets_ibfk_1 FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
  `;

  try {
    await connection.query(sql);
    console.log('✅ password_resets table created!');
    
    // Verify
    const [tables] = await connection.query("SHOW TABLES LIKE 'password_resets'");
    console.log('✅ Table verified:', tables.length > 0 ? 'EXISTS' : 'MISSING');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

addTable();