const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'givvly_crowdfunding'
};

async function checkKycSimple() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connecté à la base de données\n');

    // Check table structure
    console.log('=== Structure de la table kyc_documents ===');
    const [columns] = await connection.execute('DESCRIBE kyc_documents');
    columns.forEach(col => {
      console.log(`${col.Field}: ${col.Type}`);
    });

    // Count total KYC documents
    const [count] = await connection.execute('SELECT COUNT(*) as total FROM kyc_documents');
    console.log(`\nTotal documents KYC: ${count[0].total}`);

    // Count PENDING KYC
    const [pendingCount] = await connection.execute('SELECT COUNT(*) as total FROM kyc_documents WHERE status = "PENDING"');
    console.log(`KYC en attente (PENDING): ${pendingCount[0].total}`);

    // Get PENDING KYC with user info
    const [pendingKyc] = await connection.execute(`
      SELECT 
        kd.id,
        kd.user_id,
        kd.status,
        kd.id_card_front_url,
        kd.submitted_at,
        u.email,
        u.first_name,
        u.last_name
      FROM kyc_documents kd
      LEFT JOIN users u ON kd.user_id = u.id
      WHERE kd.status = 'PENDING'
      LIMIT 10
    `);

    console.log(`\n=== KYC en attente ===`);
    if (pendingKyc.length === 0) {
      console.log('⚠️  Aucun KYC en attente trouvé');
    } else {
      pendingKyc.forEach((doc, index) => {
        console.log(`\n${index + 1}. ID: ${doc.id}`);
        console.log(`   Email: ${doc.email || 'N/A'}`);
        console.log(`   Nom: ${doc.first_name || ''} ${doc.last_name || ''}`);
        console.log(`   Status: ${doc.status}`);
        console.log(`   Document: ${doc.id_card_front_url || 'N/A'}`);
        console.log(`   Soumis le: ${doc.submitted_at}`);
      });
    }

    // Check all KYC statuses
    console.log(`\n=== Répartition des statuts KYC ===`);
    const [statusCounts] = await connection.execute(`
      SELECT status, COUNT(*) as count 
      FROM kyc_documents 
      GROUP BY status
    `);
    statusCounts.forEach(row => {
      console.log(`${row.status}: ${row.count}`);
    });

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

checkKycSimple();
