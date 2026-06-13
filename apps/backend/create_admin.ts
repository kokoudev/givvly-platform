import User from './app/models/User.js'
import { DateTime } from 'luxon'
import { hash } from '@adonisjs/hash/services/main'

async function createAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findBy('email', 'admin@givvly.com')
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists')
      console.log('Email: admin@givvly.com')
      console.log('Role:', existingAdmin.role)
      process.exit(0)
    }

    // Create admin user
    const admin = await User.create({
      email: 'admin@givvly.com',
      passwordHash: await hash.make('Admin@2024!'),
      firstName: 'Admin',
      lastName: 'Givvly',
      role: 'ADMIN',
      isActive: true,
      emailVerified: true,
      emailVerifiedAt: DateTime.now(),
      hasLocalPassword: true,
      isPremium: true,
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
