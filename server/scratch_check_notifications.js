const pool = require('./config/db');
(async () => {
  try {
    const [desc] = await pool.query('DESCRIBE notifications');
    console.log('notifications table description:', desc);
  } catch (e) {
    console.error('Error describing notifications table:', e);
  }
})();
