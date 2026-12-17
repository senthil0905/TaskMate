const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const emailService = require("../services/emailService");

// ===============================
// Forgot Password - Send reset email
// ===============================
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    console.log('[forgot] Request received for email:', email);

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required."
      });
    }

    const [users] = await pool.query(
      "SELECT user_id, name, email FROM users WHERE email = ?",
      [email.toLowerCase()]
    );

    console.log('[forgot] User found:', users.length > 0);

    // Always return success for security (don't reveal if email exists)
    if (users.length === 0) {
      return res.json({
        success: true,
        message: "If the email exists, a reset link has been sent."
      });
    }

    const user = users[0];
    console.log('[forgot] User ID:', user.user_id, 'Name:', user.name);

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Store token in database
    await pool.query(
      `INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)`,
      [user.user_id, resetToken, expiresAt]
    );
    console.log('[forgot] Token stored in DB, expires:', expiresAt.toISOString());

    // Send reset email
    console.log('[forgot] Calling emailService.sendPasswordResetEmail...');
    try {
      const emailResult = await emailService.sendPasswordResetEmail(user.email, resetToken, user.name);
      console.log('[forgot] Email service result:', emailResult);
    } catch (emailError) {
      console.error('[forgot] Email service threw error:', emailError);
      // Don't reveal email failure to user
    }

    res.json({
      success: true,
      message: "If the email exists, a reset link has been sent."
    });

  } catch (error) {
    console.error('[forgot] ERROR:', error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

// ===============================
// Reset Password - Validate token & update password
// ===============================
exports.resetPassword = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    if (!token || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match."
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters."
      });
    }

    // Find valid token
    const [resets] = await pool.query(
      `SELECT * FROM password_resets 
       WHERE token = ? AND expires_at > NOW() AND used = 0`,
      [token]
    );

    if (resets.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token."
      });
    }

    const reset = resets[0];

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update user password
    await pool.query(
      "UPDATE users SET password = ? WHERE user_id = ?",
      [hashedPassword, reset.user_id]
    );

    // Mark token as used
    await pool.query(
      "UPDATE password_resets SET used = 1 WHERE reset_id = ?",
      [reset.reset_id]
    );

    res.json({
      success: true,
      message: "Password reset successful. You can now login."
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

// ===============================
// Register
// ===============================
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }
    const [existingUser] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users(name,email,password)
       VALUES(?,?,?)`,
      [name, email, hashedPassword]
    );

    res.status(201).json({
      success: true,
      message: "User Registered Successfully"
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};

// ===============================
// Login
// ===============================
exports.login = async (req, res) => {
  try {

    const { email, password } = req.body;

    const [users] = await pool.query(
      "SELECT * FROM users WHERE email=?",
      [email]
    );

    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid Email or Password"
      });
    }

    const user = users[0];
    console.log("DB Password:", user.password);
    const validPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!validPassword) {
      return res.status(400).json({
        success: false,
        message: "Invalid Email or Password"
      });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        email: user.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.json({
      success: true,
      token,
      user: {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        profile_image: user.profile_image
      }
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });

  }
};