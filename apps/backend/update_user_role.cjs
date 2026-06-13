const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'givvly_crowdfunding'
};

async function updateUserRole() {
  let connection;
  
  try {
    // Connect to database
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connecté à la base de données');

    // List all users
    console.log('\n=== Utilisateurs existants ===');
    const [users] = await connection.execute(
      'SELECT id, email, first_name, last_name, role, is_active FROM users ORDER BY created_at DESC LIMIT 10'
    );

    if (users.length === 0) {
      console.log('⚠️  Aucun utilisateur trouvé');
      process.exit(1);
    }

    users.forEach((user, index) => {
      console.log(`${index + 1}. Email: ${user.email} | Nom: ${user.first_name} ${user.last_name} | Rôle: ${user.role} | Actif: ${user.is_active}`);
    });

    // Update the most recent user to ADMIN (or you can specify which one)
    console.log('\n=== Mise à jour du rôle ===');
    
    // Update the most recent user to ADMIN
    const mostRecentUser = users[0];
    const emailToUpdate = mostRecentUser.email;
    
    await connection.execute(
      'UPDATE users SET role = ? WHERE email = ?',
      ['ADMIN', emailToUpdate]
    );

    console.log(`✅ Rôle mis à jour pour: ${emailToUpdate}`);
    console.log(`   Nouveau rôle: ADMIN`);

    // Verify the update
    const [updatedUser] = await connection.execute(
      'SELECT id, email, first_name, last_name, role, is_active FROM users WHERE email = ?',
      [emailToUpdate]
    );

    console.log('\n=== Vérification ===');
    console.log(`Email: ${updatedUser[0].email}`);
    console.log(`Nom: ${updatedUser[0].first_name} ${updatedUser[0].last_name}`);
    console.log(`Rôle: ${updatedUser[0].role}`);
    console.log(`Actif: ${updatedUser[0].is_active}`);

    console.log('\n✅ Terminé! Vous pouvez maintenant vous reconnecter au panneau d\'administration.');
    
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

updateUserRole();
