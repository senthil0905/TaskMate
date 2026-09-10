const pool = require("./config/db");

async function checkRecords() {
  try {
    const [requests] = await pool.query("SELECT * FROM friend_requests");
    console.log("Friend requests:");
    console.log(requests);

    const [friends] = await pool.query("SELECT * FROM friends");
    console.log("Friends:");
    console.log(friends);
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkRecords();
