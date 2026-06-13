const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'givvly_crowdfunding'
};

async function checkKycData() {
  let connection;
  
  try {
    // Connect to database
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connecté à la base de données\n');

    // Check kyc_documents table
    console.log('=== Table kyc_documents ===');
    const [kycDocs] = await connection.execute('SELECT * FROM kyc_documents');
    console.log(`Nombre de documents KYC: ${kycDocs.length}`);
    
    if (kycDocs.length > 0) {
      kycDocs.forEach((doc, index) => {
        console.log(`\n${index + 1}. ID: ${doc.id}`);
        console.log(`   User ID: ${doc.user_id}`);
        console.log(`   Status: ${doc.status}`);
        console.log(`   ID Card Front: ${doc.id_card_front_url || 'N/A'}`);
        console.log(`   ID Card Back: ${doc.id_card_back_url || 'N/A'}`);
        console.log(`   Selfie: ${doc.selfie_url || 'N/A'}`);
        console.log(`   Submitted At: ${doc.submitted_at}`);
        console.log(`   Reviewed At: ${doc.reviewed_at || 'N/A'}`);
      });
    } else {
      console.log('⚠️  Aucun document KYC trouvé dans la table kyc_documents');
    }

    // Check users table for KYC status
    console.log('\n=== Table users (statut KYC) ===');
    const [users] = await connection.execute(
      'SELECT id, email, first_name, last_name, kyc_status FROM users WHERE kyc_status IS NOT NULL AND kyc_status != "PENDING"'
    );
    console.log(`Utilisateurs avec KYC: ${users.length}`);
    
    if (users.length > 0) {
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. Email: ${user.email}`);
        console.log(`   Nom: ${user.first_name} ${user.last_name}`);
        console.log(`   Statut KYC: ${user.kyc_status}`);
      });
    }

    // Check specifically for PENDING KYC
    console.log('\n=== KYC en attente (PENDING) ===');
    const [pendingKyc] = await connection.execute(
      'SELECT kd.*, u.email, u.first_name, u.last_name FROM kyc_documents kd JOIN users u ON kd.user_id = u.id WHERE kd.status = "PENDING"'
    );
    console.log(`KYC en attente: ${pendingKyc.length}`);
    
    if (pendingKyc.length > 0) {
      pendingKyc.forEach((doc, index) => {
        console.log(`\n${index + 1}. Email: ${doc.email}`);
        console.log(`   Nom: ${doc.first_name} ${doc.last_name}`);
        console.log(`   Status: ${doc.status}`);
        console.log(`   ID Card: ${doc.id_card_front_url}`);
      });
    } else {
      console.log('⚠️  Aucun KYC en attente trouvé');
    }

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

checkKycData();
