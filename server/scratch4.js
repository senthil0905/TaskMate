const pool = require("./config/db");

async function checkSchema() {
  try {
    const [usersDesc] = await pool.query("DESCRIBE users");
    console.log("Users table:");
    console.log(usersDesc);

    const [tables] = await pool.query("SHOW TABLES");
    console.log("Tables in DB:");
    console.log(tables);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkSchema();
