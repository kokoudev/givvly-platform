import mysql from 'mysql2/promise';

async function updateDb() {
  const c = await mysql.createConnection({host:'localhost',user:'root',password:'root',database:'givvly_crowdfunding'});
  
  try {
    await c.query("ALTER TABLE users ADD COLUMN provider VARCHAR(20) DEFAULT 'local'");
    console.log('Added provider');
  } catch(e){ console.log(e.message); }
  
  try {
    await c.query("CREATE TABLE reports (id VARCHAR(255) PRIMARY KEY, campaign_id VARCHAR(255), user_id VARCHAR(255), motive TEXT, status VARCHAR(20) DEFAULT 'PENDING', created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
    console.log('Created reports');
  } catch(e){ console.log(e.message); }
  
  try {
    await c.query("ALTER TABLE campaigns ADD COLUMN status VARCHAR(20) DEFAULT 'ACTIVE'");
    console.log('Added status to campaigns');
  } catch(e){ console.log(e.message); }
  
  process.exit(0);
}

updateDb();
