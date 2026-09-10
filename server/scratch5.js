const pool = require("./config/db");

async function testFetch() {
  try {
    const userId = 1; // Assuming user 1 exists
    const [settings] = await pool.query(
        "SELECT * FROM user_settings WHERE user_id = ?",
        [userId]
    );

    if (settings.length === 0) {
        console.log("No settings found, returning defaults.");
    } else {
        console.log("Settings found:", settings[0]);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
testFetch();
