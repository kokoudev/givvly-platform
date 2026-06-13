const http = require('http');

async function loginAndGetToken() {
  const postData = JSON.stringify({
    email: 'admin@givvly.com',
    password: 'Admin@2024!'
  });

  const options = {
    hostname: 'localhost',
    port: 3333,
    path: '/api/v1/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log('=== Login Response ===');
        console.log(`Status Code: ${res.statusCode}`);
        console.log(`Response: ${data}`);
        
        try {
          const jsonResponse = JSON.parse(data);
          if (jsonResponse.token) {
            console.log(`\n✅ Token obtenu: ${jsonResponse.token.substring(0, 50)}...`);
            resolve(jsonResponse.token);
          } else {
            console.log('\n❌ Pas de token dans la réponse');
            resolve(null);
          }
        } catch (e) {
          console.log('\n❌ Erreur de parsing JSON');
          resolve(null);
        }
      });
    });

    req.on('error', (error) => {
      console.error('Error:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

async function testWithToken(token) {
  if (!token) {
    console.log('\n❌ Impossible de tester sans token');
    return;
  }

  const options = {
    hostname: 'localhost',
    port: 3333,
    path: '/api/v1/admin/kyc/pending',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log('\n=== Test KYC Pending avec Token ===');
        console.log(`Status Code: ${res.statusCode}`);
        console.log(`Response: ${data}`);
        resolve({ statusCode: res.statusCode, data });
      });
    });

    req.on('error', (error) => {
      console.error('Error:', error.message);
      reject(error);
    });

    req.end();
  });
}

async function run() {
  try {
    const token = await loginAndGetToken();
    await testWithToken(token);
    process.exit(0);
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

run();
