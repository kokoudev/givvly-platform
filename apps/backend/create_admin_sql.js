import db from '@adonisjs/lucid/services/db'
import { hash } from '@adonisjs/hash'

async function createAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await db.from('users').where('email', 'admin@givvly.com').first()
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists')
      console.log('Email: admin@givvly.com')
      console.log('Role:', existingAdmin.role)
      process.exit(0)
    }

    // Hash the password
    const passwordHash = await hash.make('Admin@2024!')

    // Create admin user
    await db.table('users').insert({
      id: db.raw('UUID()'),
      email: 'admin@givvly.com',
      password_hash: passwordHash,
      first_name: 'Admin',
      last_name: 'Givvly',
      role: 'ADMIN',
      is_active: true,
      email_verified: true,
      email_verified_at: new Date(),
      has_local_password: true,
      is_premium: true,
      kyc_status: 'VERIFIED',
      created_at: new Date(),
      updated_at: new Date(),
    })

    console.log('✅ Admin user created successfully')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('Email: admin@givvly.com')
    console.log('Password: Admin@2024!')
    console.log('Role: ADMIN')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('')
    console.log('🔐 Please change the password after first login!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Error creating admin user:', error)
    process.exit(1)
  }
}

createAdmin()
