const axios = require('axios');

const API_URL = 'http://localhost:3333/api/v1';

async function resetKycStatus() {
  try {
    // Login as admin or use a token
    // For now, let's just show the SQL query to run manually
    console.log('Please run this SQL query in your MySQL database:');
    console.log('');
    console.log("UPDATE users SET kyc_status = 'NOT_STARTED' WHERE email = 'newordi16@gmail.com';");
    console.log('');
    console.log('You can use phpMyAdmin, MySQL Workbench, or any MySQL client to run this query.');
  } catch (error) {
    console.error('Error:', error);
  }
}

resetKycStatus();
