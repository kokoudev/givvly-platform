const mysql = require('mysql2/promise');
require('dotenv').config({ path: 'apps/backend/.env' });

async function resetKycStatus() {
  const email = process.argv[2] || 'newordi16@gmail.com';
  
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'givvly',
  });

  try {
    // Get user ID first
    const [users] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      console.log(`❌ User not found: ${email}`);
      return;
    }
    
    const userId = users[0].id;
    
    // Delete KYC documents for this user
    await connection.execute(
      'DELETE FROM kyc_documents WHERE user_id = ?',
      [userId]
    );
    console.log(`✅ Deleted KYC documents for ${email}`);
    
    // Reset KYC status for the user
    await connection.execute(
      'UPDATE users SET kyc_status = ?, kyc_verified_at = NULL, kyc_document_url = NULL, kyc_rejection_reason = NULL WHERE email = ?',
      ['NOT_STARTED', email]
    );
    
    console.log(`✅ KYC status reset to NOT_STARTED for ${email}`);
    console.log(`✅ User ID: ${userId}`);
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

resetKycStatus();
