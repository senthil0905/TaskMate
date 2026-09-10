const pool = require("./config/db");

async function checkSchema() {
  try {
    const [friendsDesc] = await pool.query("DESCRIBE friends");
    console.log("Friends table:");
    console.log(friendsDesc);

    const [requestsDesc] = await pool.query("DESCRIBE friend_requests");
    console.log("Friend requests table:");
    console.log(requestsDesc);
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkSchema();
