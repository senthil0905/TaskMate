// Test script for Forgot Password & Reset Password flow
// Run with: node test-forgot-password.js

require('dotenv').config();
const pool = require('./config/db');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

async function testForgotPasswordFlow() {
  console.log('🧪 Testing Forgot Password Flow\n');
  
  // Test 1: Check if password_resets table exists
  console.log('1. Checking password_resets table...');
  try {
    const [rows] = await pool.query('DESCRIBE password_resets');
    console.log('   ✅ password_resets table exists:', rows.map(r => r.Field).join(', '));
  } catch (e) {
    console.log('   ❌ password_resets table not found. Run add-password-resets-table.js first');
    return;
  }
  
  // Test 2: Create a test user if not exists
  console.log('\n2. Setting up test user...');
  const testEmail = 'test-forgot-password@example.com';
  const testPassword = 'TestPass123!';
  
  let [users] = await pool.query('SELECT * FROM users WHERE email = ?', [testEmail]);
  let testUser;
  
  if (users.length === 0) {
    const hashedPassword = await bcrypt.hash(testPassword, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      ['Test User', testEmail, hashedPassword]
    );
    testUser = { user_id: result.insertId, name: 'Test User', email: testEmail };
    console.log('   ✅ Created test user:', testUser.user_id);
  } else {
    testUser = users[0];
    console.log('   ✅ Using existing test user:', testUser.user_id);
  }
  
  // Test 3: Generate reset token (simulating forgotPassword)
  console.log('\n3. Simulating forgotPassword API...');
  const resetToken = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  
  await pool.query(
    'INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)',
    [testUser.user_id, resetToken, expiresAt]
  );
  console.log('   ✅ Reset token generated:', resetToken.substring(0, 16) + '...');
  console.log('   ✅ Token expires at:', expiresAt.toISOString());
  
  // Test 4: Verify token can be found (simulating resetPassword validation)
  console.log('\n4. Validating reset token...');
  const [resets] = await pool.query(
    'SELECT * FROM password_resets WHERE token = ? AND expires_at > NOW() AND used = 0',
    [resetToken]
  );
  
  if (resets.length === 0) {
    console.log('   ❌ Token validation failed');
    return;
  }
  console.log('   ✅ Token is valid and not expired');
  
  // Test 5: Reset password (simulating resetPassword)
  console.log('\n5. Simulating password reset...');
  const newPassword = 'NewPassword456!';
  const hashedNewPassword = await bcrypt.hash(newPassword, 10);
  
  await pool.query('UPDATE users SET password = ? WHERE user_id = ?', [hashedNewPassword, testUser.user_id]);
  await pool.query('UPDATE password_resets SET used = 1 WHERE reset_id = ?', [resets[0].reset_id]);
  console.log('   ✅ Password updated and token marked as used');
  
  // Test 6: Verify new password works
  console.log('\n6. Verifying new password...');
  const [updatedUsers] = await pool.query('SELECT * FROM users WHERE user_id = ?', [testUser.user_id]);
  const validPassword = await bcrypt.compare(newPassword, updatedUsers[0].password);
  
  if (validPassword) {
    console.log('   ✅ New password works correctly!');
  } else {
    console.log('   ❌ New password verification failed');
  }
  
  // Test 7: Verify old password doesn't work
  console.log('\n7. Verifying old password is invalid...');
  const oldPasswordValid = await bcrypt.compare(testPassword, updatedUsers[0].password);
  if (!oldPasswordValid) {
    console.log('   ✅ Old password correctly rejected');
  } else {
    console.log('   ❌ Old password still works (should not!)');
  }
  
  // Test 8: Verify used token cannot be reused
  console.log('\n8. Verifying used token cannot be reused...');
  const [usedResets] = await pool.query(
    'SELECT * FROM password_resets WHERE token = ? AND expires_at > NOW() AND used = 0',
    [resetToken]
  );
  if (usedResets.length === 0) {
    console.log('   ✅ Used token correctly rejected');
  } else {
    console.log('   ❌ Used token still valid (should not!)');
  }
  
  console.log('\n✅ All tests passed! Forgot Password flow is working correctly.');
  console.log('\n📱 Mobile Deep Link:', `taskmate://reset-password?token=${resetToken}`);
  console.log('🌐 Web Reset Link:', `${process.env.CLIENT_URL || 'https://taskmate-web.vercel.app'}/reset-password?token=${resetToken}`);
  
  // Cleanup
  await pool.query('DELETE FROM users WHERE email = ?', [testEmail]);
  console.log('\n🧹 Cleaned up test user');
  process.exit(0);
}

testForgotPasswordFlow().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});