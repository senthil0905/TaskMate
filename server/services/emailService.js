/**
 * Email Service - Nodemailer with Gmail SMTP
 * For production, use SendGrid, Mailgun, or similar
 */

const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.init();
  }

  init() {
    // Gmail SMTP configuration
    // For production, use environment variables
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER || process.env.EMAIL_USER,
        pass: process.env.SMTP_PASS || process.env.EMAIL_PASS,
      },
    });

    // Verify connection
    this.transporter.verify((error, success) => {
      if (error) {
        console.warn('⚠️ Email service not configured:', error.message);
      } else {
        console.log('✅ Email service ready');
      }
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email, resetToken, userName) {
    const resetUrl = `${process.env.CLIENT_URL || 'https://taskmate-web.vercel.app'}/reset-password?token=${resetToken}`;
    const expiresIn = '1 hour';

    const mailOptions = {
      from: `"TaskMate" <${process.env.SMTP_USER || process.env.EMAIL_USER}>`,
      to: email,
      subject: '🔐 TaskMate - Password Reset Request',
      html: this.getResetPasswordTemplate(userName, resetUrl, expiresIn),
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Password reset email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Email send failed:', error);
      throw new Error('Failed to send reset email');
    }
  }

  /**
   * HTML email template for password reset
   */
  getResetPasswordTemplate(userName, resetUrl, expiresIn) {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1A1A2E; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #6C63FF 0%, #8B83FF 100%); padding: 40px 20px; text-align: center; border-radius: 16px 16px 0 0;">
    <h1 style="color: #FFFFFF; margin: 0; font-size: 28px; font-weight: 700;">TaskMate</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0;">Password Reset Request</p>
  </div>
  
  <div style="background: #FFFFFF; padding: 40px; border: 1px solid #E5E7EB; border-top: none; border-radius: 0 0 16px 16px;">
    <p style="font-size: 16px; color: #1A1A2E; margin-top: 0;">Hi <strong>${userName}</strong>,</p>
    
    <p style="font-size: 16px; color: #4B5563;">You requested to reset your TaskMate password. Click the button below to create a new password:</p>
    
    <div style="text-align: center; margin: 32px 0;">
      <a href="${resetUrl}" 
         style="display: inline-block; background: linear-gradient(135deg, #6C63FF 0%, #8B83FF 100%); color: #FFFFFF; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(108, 99, 255, 0.3);">
        Reset My Password
      </a>
    </div>
    
    <p style="font-size: 14px; color: #6B7280; text-align: center;">
      Or copy this link: <br>
      <span style="word-break: break-all; color: #6C63FF;">${resetUrl}</span>
    </p>
    
    <div style="background: #FEF3C7; border: 1px solid #F59E0B; border-radius: 8px; padding: 16px; margin: 24px 0;">
      <p style="margin: 0; font-size: 14px; color: #92400E;">
        <strong>⚠️ Important:</strong> This link expires in <strong>1 hour</strong> for security reasons. 
        If you didn't request this, please ignore this email.
      </p>
    </div>
    
    <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 24px 0;">
    
    <p style="font-size: 13px; color: #9CA3AF; text-align: center; margin: 0;">
      If you're having trouble, copy the link above into your browser.<br>
      This is an automated message from TaskMate. Please do not reply.
    </p>
  </div>
  
  <div style="text-align: center; padding: 20px; color: #9CA3AF; font-size: 12px;">
    © 2024 TaskMate. All rights reserved.
  </div>
</body>
</html>`;
  }

  /**
   * Test email configuration
   */
  async testConnection() {
    try {
      await this.transporter.verify();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = new EmailService();