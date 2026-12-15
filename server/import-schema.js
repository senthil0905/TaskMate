/**
 * TaskMate Schema Import Script
 * Run: node import-schema.js
 * Imports the complete database schema to TiDB Cloud
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function importSchema() {
  console.log('🔌 Connecting to TiDB Cloud...');
  
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    multipleStatements: true
  });

  console.log('✅ Connected!');

  // Read schema file
  const schemaPath = path.join(__dirname, '../database/taskmate_combined_clean.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  console.log('📥 Importing schema...');
  
  try {
    // Split by semicolon and execute each statement
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (const stmt of statements) {
      if (stmt.trim()) {
        await connection.query(stmt + ';');
      }
    }
    
    console.log('✅ Schema imported successfully!');
    
    // Verify tables
    const [tables] = await connection.query('SHOW TABLES');
    console.log('\n📋 Created tables:');
    tables.forEach(t => console.log(`  - ${Object.values(t)[0]}`));
    
  } catch (error) {
    console.error('❌ Import failed:', error.message);
    if (error.sql) {
      console.error('Failed SQL:', error.sql.substring(0, 200) + '...');
    }
  } finally {
    await connection.end();
  }
}

importSchema();