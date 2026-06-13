import User from './app/models/User.js'
import db from '@adonisjs/lucid/services/db'

async function listUsers() {
  try {
    const users = await User.query().select('id', 'email', 'firstName', 'lastName', 'role', 'isActive')
    
    console.log('\n=== All Users ===')
    console.log('ID | Email | Name | Role | Active')
    console.log('---|-------|------|------|-------')
    
    users.forEach(user => {
      console.log(`${user.id.substring(0, 8)}... | ${user.email} | ${user.firstName || ''} ${user.lastName || ''} | ${user.role} | ${user.isActive}`)
    })
    
    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

async function setAdminRole(email) {
  try {
    const user = await User.findBy('email', email)
    
    if (!user) {
      console.log(`❌ User with email ${email} not found`)
      process.exit(1)
    }
    
    console.log(`\n=== Updating User Role ===`)
    console.log(`Email: ${user.email}`)
    console.log(`Current role: ${user.role}`)
    
    user.role = 'ADMIN'
    await user.save()
    
    console.log(`✅ User role updated to ADMIN`)
    console.log(`Email: ${user.email}`)
    console.log(`New role: ${user.role}`)
    
    process.exit(0)
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

// Get command from command line
const command = process.argv[2]
const email = process.argv[3]

if (command === 'list') {
  listUsers()
} else if (command === 'set-admin' && email) {
  setAdminRole(email)
} else {
  console.log('Usage:')
  console.log('  node manage_admin_users.js list')
  console.log('  node manage_admin_users.js set-admin <email>')
  console.log('')
  console.log('Examples:')
  console.log('  node manage_admin_users.js list')
  console.log('  node manage_admin_users.js set-admin user@example.com')
  process.exit(1)
}
