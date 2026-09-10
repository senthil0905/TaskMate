const pool = require("./config/db");

async function acceptRequest() {
  try {
    const status = 'Accepted';
    const id = 2;
    const userId = 1;

    const [requests] = await pool.query(
        "SELECT * FROM friend_requests WHERE request_id = ?",
        [id]
    );

    const request = requests[0];
    console.log("Request fetched:", request);

    if (request.receiver_id !== userId) {
        console.log("Permission denied", request.receiver_id, userId);
        process.exit(1);
    }

    await pool.query(
        "UPDATE friend_requests SET status = ? WHERE request_id = ?",
        [status, id]
    );
    console.log("Updated status");

    if (status === 'Accepted') {
        await pool.query(
            "INSERT INTO friends (user_id, friend_user_id) VALUES (?, ?)",
            [request.sender_id, request.receiver_id]
        );
        await pool.query(
            "INSERT INTO friends (user_id, friend_user_id) VALUES (?, ?)",
            [request.receiver_id, request.sender_id]
        );
        console.log("Inserted friends");
    }

    process.exit(0);
  } catch (err) {
    console.error("ERROR CAUGHT:");
    console.error(err);
    process.exit(1);
  }
}

acceptRequest();
