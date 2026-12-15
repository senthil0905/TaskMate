/**
 * TaskMate Connection Test Script
 * Run: node test-connection.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
  console.log('🔌 Testing TiDB Cloud connection...');
  console.log(`Host: ${process.env.DB_HOST}`);
  console.log(`Database: ${process.env.DB_NAME}`);
  console.log(`User: ${process.env.DB_USER}`);
  console.log(`SSL: ${process.env.DB_SSL}`);

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    });

    console.log('✅ Connected successfully!');

    // Test query
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`\n📋 Tables in ${process.env.DB_NAME}:`);
    
    if (tables.length === 0) {
      console.log('  (empty - run import-schema.js)');
    } else {
      tables.forEach(t => console.log(`  - ${Object.values(t)[0]}`));
    }

    // Test users table
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
    console.log(`\n👥 Users: ${users[0].count}`);

    await connection.end();
    console.log('\n✅ All tests passed!');

  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Check credentials in .env');
    console.error('2. Ensure TiDB cluster is "Active"');
    console.error('3. Verify IP allowlist (TiDB Console → Security)');
    console.error('4. Check SSL config');
    process.exit(1);
  }
}

testConnection();