const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

// Database configuration
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'givvly_crowdfunding'
};

async function createBcryptAdmin() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connecté à la base de données');

    // Hash password with bcrypt
    const password = 'Admin@2024!';
    const passwordHash = await bcrypt.hash(password, 10);
    console.log('✅ Mot de passe hashé avec bcrypt');

    // Check if admin exists
    const [existingAdmin] = await connection.execute(
      'SELECT * FROM users WHERE email = ?',
      ['admin@givvly.com']
    );

    if (existingAdmin.length > 0) {
      console.log('\n⚠️  Admin existe déjà, mise à jour du mot de passe');
      await connection.execute(
        'UPDATE users SET password_hash = ? WHERE email = ?',
        [passwordHash, 'admin@givvly.com']
      );
      console.log('✅ Mot de passe mis à jour');
    } else {
      console.log('\n⚠️  Admin n\'existe pas, création');
      const { v4: uuidv4 } = require('uuid');
      const userId = uuidv4();
      
      await connection.execute(
        `INSERT INTO users (
          id, email, password_hash, first_name, last_name, role,
          is_active, email_verified, email_verified_at, has_local_password,
          is_premium, kyc_status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          userId,
          'admin@givvly.com',
          passwordHash,
          'Admin',
          'Givvly',
          'ADMIN',
          true,
          true,
          new Date(),
          true,
          true,
          'VERIFIED'
        ]
      );
      console.log('✅ Admin créé');
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email: admin@givvly.com');
    console.log('Password: Admin@2024!');
    console.log('Role: ADMIN');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createBcryptAdmin();
