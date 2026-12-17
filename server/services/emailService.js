/**
 * Email Service - Brevo API (works on Render free tier, no domain required)
 * For production, use SendGrid, Mailgun, or similar
 */

const BREVO_API_KEY = process.env.BREVO_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || 'TaskMate <noreply@taskmate.app>';
const FROM_NAME = process.env.FROM_NAME || 'TaskMate';

class EmailService {
  constructor() {
    this.isConfigured = !!BREVO_API_KEY;
    if (this.isConfigured) {
      console.log('✅ Email service ready (Brevo API)');
    } else {
      console.warn('⚠️ BREVO_API_KEY not set - using mock mode');
    }
  }

  /**
   * Send password reset email via Brevo API
   */
  async sendPasswordResetEmail(email, resetToken, userName) {
    const webResetUrl = `${process.env.CLIENT_URL || 'https://taskmate-web.vercel.app'}/reset-password?token=${resetToken}`;
    const mobileResetUrl = `taskmate://reset-password?token=${resetToken}`;
    const expiresIn = '1 hour';

    // If not configured, silently succeed (for security - don't reveal if email exists)
    if (!this.isConfigured) {
      console.log('📧 [MOCK] Password reset email would be sent to:', email);
      console.log('📧 [MOCK] Web reset URL:', webResetUrl);
      console.log('📧 [MOCK] Mobile reset URL:', mobileResetUrl);
      return { success: true, mock: true, message: 'Email service not configured - check server logs for reset links', webResetUrl, mobileResetUrl };
    }

    const html = this.getResetPasswordTemplate(userName, webResetUrl, mobileResetUrl, expiresIn);

    try {
      console.log('[brevo] Sending reset email to:', email);
      console.log('[brevo] FROM_EMAIL:', FROM_EMAIL);
      console.log('[brevo] API_KEY prefix:', BREVO_API_KEY?.substring(0, 10) + '...');

      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': BREVO_API_KEY,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          sender: {
            name: FROM_NAME,
            email: FROM_EMAIL.replace(/.*<(.*)>/, '$1'),
          },
          to: [{ email, name: userName }],
          subject: '🔐 TaskMate - Password Reset Request',
          htmlContent: html,
        }),
      });

      const bodyText = await response.text();
      console.log('[brevo] Response status:', response.status);
      console.log('[brevo] Response body:', bodyText);

      let data;
      try {
        data = JSON.parse(bodyText);
      } catch (e) {
        data = { raw: bodyText };
      }

      if (!response.ok) {
        const errorMsg = data.message || data.error || data.raw || `Brevo HTTP ${response.status}`;
        console.error('[brevo] ERROR:', errorMsg);
        throw new Error(errorMsg);
      }

      console.log('✅ Password reset email sent via Brevo:', data.messageId);
      return { success: true, messageId: data.messageId };
    } catch (error) {
      console.error('❌ Email send failed:', error.message);
      // Don't throw - return success for security (don't reveal if email exists)
      return { success: true, mock: true, error: error.message };
    }
  }

  /**
   * HTML email template for password reset
   */
  getResetPasswordTemplate(userName, webResetUrl, mobileResetUrl, expiresIn) {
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
    
    <p style="font-size: 16px; color: #4B5563;">You requested to reset your TaskMate password. Choose how you'd like to reset:</p>
    
    <!-- Mobile App Button -->
    <div style="text-align: center; margin: 24px 0;">
      <a href="${mobileResetUrl}" 
         style="display: inline-block; background: linear-gradient(135deg, #10B981 0%, #059669 100%); color: #FFFFFF; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);">
        📱 Open in TaskMate App
      </a>
    </div>
    
    <p style="font-size: 14px; color: #6B7280; text-align: center; margin: 16px 0;">
      — OR —
    </p>
    
    <!-- Web Button -->
    <div style="text-align: center; margin: 24px 0;">
      <a href="${webResetUrl}" 
         style="display: inline-block; background: linear-gradient(135deg, #6C63FF 0%, #8B83FF 100%); color: #FFFFFF; padding: 16px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px; box-shadow: 0 4px 12px rgba(108, 99, 255, 0.3);">
        🌐 Reset via Web Browser
      </a>
    </div>
    
    <p style="font-size: 14px; color: #6B7280; text-align: center;">
      Or copy a link: <br>
      <span style="word-break: break-all; color: #10B981;">${mobileResetUrl}</span><br>
      <span style="word-break: break-all; color: #6C63FF;">${webResetUrl}</span>
    </p>
    
    <div style="background: #FEF3C7; border: 1px solid #F59E0B; border-radius: 8px; padding: 16px; margin: 24px 0;">
      <p style="margin: 0; font-size: 14px; color: #92400E;">
        <strong>⚠️ Important:</strong> This link expires in <strong>${expiresIn}</strong> for security reasons. 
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
    if (!this.isConfigured) {
      return { success: false, error: 'BREVO_API_KEY not configured' };
    }
    try {
      // Brevo API key format check
      if (!BREVO_API_KEY.startsWith('xkeysib-')) {
        return { success: false, error: 'Invalid Brevo API key format (should start with xkeysib-)' };
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = new EmailService();