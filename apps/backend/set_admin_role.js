const { default: User } = require('./app/models/User.js')
const db = require('@adonisjs/lucid/services/db')

async function setAdminRole(email) {
  try {
    const user = await User.findBy('email', email)
    
    if (!user) {
      console.log(`User with email ${email} not found`)
      process.exit(1)
    }
    
    console.log(`Found user: ${user.email}`)
    console.log(`Current role: ${user.role}`)
    
    user.role = 'ADMIN'
    await user.save()
    
    console.log(`✅ User role updated to ADMIN`)
    console.log(`Email: ${user.email}`)
    console.log(`Role: ${user.role}`)
    
    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

// Get email from command line
const email = process.argv[2]

if (!email) {
  console.log('Usage: node set_admin_role.js <email>')
  console.log('Example: node set_admin_role.js user@example.com')
  process.exit(1)
}

setAdminRole(email)
