import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/User'
import { DateTime } from 'luxon'
import { hash } from '@adonisjs/hash/services/main'

export default class AdminUserSeeder extends BaseSeeder {
  async run() {
    // Check if admin already exists
    const existingAdmin = await User.findBy('email', 'admin@givvly.com')
    
    if (existingAdmin) {
      console.log('Admin user already exists')
      return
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
    console.log('Email: admin@givvly.com')
    console.log('Password: Admin@2024!')
    console.log('Role: ADMIN')
  }
}
