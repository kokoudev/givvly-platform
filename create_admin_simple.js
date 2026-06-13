const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

// Database configuration (update these if needed)
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'givvly_crowdfunding'
};

async function createAdmin() {
  let connection;
  
  try {
    // Connect to database
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');

    // Check if admin already exists
    const [existingAdmin] = await connection.execute(
      'SELECT * FROM users WHERE email = ?',
      ['admin@givvly.com']
    );

    if (existingAdmin.length > 0) {
      console.log('⚠️  Admin user already exists');
      console.log('Email: admin@givvly.com');
      console.log('Role:', existingAdmin[0].role);
      process.exit(0);
    }

    // Hash the password
    const passwordHash = await bcrypt.hash('Admin@2024!', 10);
    console.log('✅ Password hashed');

    // Generate UUID
    const { v4: uuidv4 } = require('uuid');
    const userId = uuidv4();

    // Create admin user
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

    console.log('✅ Admin user created successfully');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email: admin@givvly.com');
    console.log('Password: Admin@2024!');
    console.log('Role: ADMIN');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('🔐 Please change the password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createAdmin();
