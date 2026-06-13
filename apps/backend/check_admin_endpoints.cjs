const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'givvly_crowdfunding'
};

async function checkAdminEndpoints() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connecté à la base de données\n');

    // Check users table
    console.log('=== Table users ===');
    const [users] = await connection.execute('SELECT COUNT(*) as total FROM users WHERE deleted_at IS NULL');
    console.log(`Total utilisateurs (actifs): ${users[0].total}`);

    const [activeUsers] = await connection.execute('SELECT COUNT(*) as total FROM users WHERE is_active = TRUE AND deleted_at IS NULL');
    console.log(`Utilisateurs actifs: ${activeUsers[0].total}`);

    // Get sample users
    const [sampleUsers] = await connection.execute(`
      SELECT id, email, first_name, last_name, role, is_active, kyc_status 
      FROM users 
      WHERE deleted_at IS NULL 
      ORDER BY created_at DESC 
      LIMIT 5
    `);
    
    console.log('\n=== Exemple d\'utilisateurs ===');
    if (sampleUsers.length === 0) {
      console.log('⚠️  Aucun utilisateur trouvé');
    } else {
      sampleUsers.forEach((user, index) => {
        console.log(`\n${index + 1}. Email: ${user.email}`);
        console.log(`   Nom: ${user.first_name} ${user.last_name}`);
        console.log(`   Rôle: ${user.role}`);
        console.log(`   Actif: ${user.is_active}`);
        console.log(`   KYC: ${user.kyc_status}`);
      });
    }

    // Check campaigns table
    console.log('\n=== Table campaigns ===');
    const [campaigns] = await connection.execute('SELECT COUNT(*) as total FROM campaigns WHERE deleted_at IS NULL');
    console.log(`Total campagnes (actives): ${campaigns[0].total}`);

    const [sampleCampaigns] = await connection.execute(`
      SELECT id, title, status, creator_id 
      FROM campaigns 
      WHERE deleted_at IS NULL 
      ORDER BY created_at DESC 
      LIMIT 3
    `);
    
    console.log('\n=== Exemple de campagnes ===');
    if (sampleCampaigns.length === 0) {
      console.log('⚠️  Aucune campagne trouvée');
    } else {
      sampleCampaigns.forEach((camp, index) => {
        console.log(`\n${index + 1}. Titre: ${camp.title}`);
        console.log(`   Status: ${camp.status}`);
        console.log(`   Creator ID: ${camp.creator_id}`);
      });
    }

    // Check donations table
    console.log('\n=== Table donations ===');
    const [donations] = await connection.execute('SELECT COUNT(*) as total FROM donations');
    console.log(`Total donations: ${donations[0].total}`);

    // Check KYC documents
    console.log('\n=== Table kyc_documents ===');
    const [kycDocs] = await connection.execute('SELECT COUNT(*) as total FROM kyc_documents');
    console.log(`Total documents KYC: ${kycDocs[0].total}`);

    const [kycPending] = await connection.execute('SELECT COUNT(*) as total FROM kyc_documents WHERE status = "PENDING"');
    console.log(`KYC en attente: ${kycPending[0].total}`);

    // Test the exact queries that AdminController would run
    console.log('\n=== Test des queries AdminController ===');
    
    // Dashboard stats
    const [totalUsers] = await connection.execute('SELECT COUNT(*) as count FROM users WHERE deleted_at IS NULL');
    const [activeUsersCount] = await connection.execute('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE AND deleted_at IS NULL');
    const [bannedUsers] = await connection.execute('SELECT COUNT(*) as count FROM users WHERE is_active = FALSE AND deleted_at IS NULL');
    
    console.log(`Dashboard - Total Users: ${totalUsers[0].count}`);
    console.log(`Dashboard - Active Users: ${activeUsersCount[0].count}`);
    console.log(`Dashboard - Banned Users: ${bannedUsers[0].count}`);

    // List users query
    const [listUsers] = await connection.execute(`
      SELECT id, email, first_name, last_name, phone, role, is_active, kyc_status, created_at 
      FROM users 
      ORDER BY created_at DESC 
      LIMIT 20
    `);
    console.log(`\nList Users - Found: ${listUsers.length} users`);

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

checkAdminEndpoints();
