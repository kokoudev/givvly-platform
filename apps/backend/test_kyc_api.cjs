const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'givvly_crowdfunding'
};

async function testKycApi() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connecté à la base de données\n');

    // Test the exact query that AdonisJS would run
    console.log('=== Test de la query ===');
    const [kycDocs] = await connection.execute(
      'SELECT * FROM kyc_documents WHERE status = ?',
      ['PENDING']
    );
    
    console.log(`Nombre de KYC PENDING: ${kycDocs.length}`);
    
    if (kycDocs.length > 0) {
      console.log('\nDétails du KYC:');
      console.log('Colonnes disponibles:', Object.keys(kycDocs[0]));
      
      kycDocs.forEach((doc, index) => {
        console.log(`\n${index + 1}. KYC Document`);
        console.log(`   ID: ${doc.id}`);
        console.log(`   User ID: ${doc.user_id}`);
        console.log(`   Status: ${doc.status}`);
        console.log(`   Front URL: ${doc.id_card_front_url}`);
        console.log(`   Back URL: ${doc.id_card_back_url}`);
        console.log(`   Selfie URL: ${doc.selfie_url}`);
        console.log(`   Submitted At: ${doc.submitted_at}`);
      });

      // Test with user join
      console.log('\n=== Test avec JOIN user ===');
      const [kycWithUser] = await connection.execute(`
        SELECT 
          kd.*,
          u.email,
          u.first_name,
          u.last_name
        FROM kyc_documents kd
        LEFT JOIN users u ON kd.user_id = u.id
        WHERE kd.status = 'PENDING'
      `);
      
      console.log(`Nombre de KYC avec user: ${kycWithUser.length}`);
      
      if (kycWithUser.length > 0) {
        kycWithUser.forEach((doc, index) => {
          console.log(`\n${index + 1}. KYC avec User`);
          console.log(`   Email: ${doc.email}`);
          console.log(`   Nom: ${doc.first_name} ${doc.last_name}`);
          console.log(`   Status: ${doc.status}`);
        });
      }
    } else {
      console.log('⚠️  Aucun KYC PENDING trouvé');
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

testKycApi();
