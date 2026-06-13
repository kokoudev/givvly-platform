const http = require('http');

async function testAdminApi() {
  const options = {
    hostname: 'localhost',
    port: 3333,
    path: '/api/v1/admin/users',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer test-token' // Fake token for testing
    }
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log('=== Test API Admin Users ===');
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

async function testKycApi() {
  const options = {
    hostname: 'localhost',
    port: 3333,
    path: '/api/v1/admin/kyc/pending',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer test-token'
    }
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log('\n=== Test API Admin KYC Pending ===');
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

async function testDashboardApi() {
  const options = {
    hostname: 'localhost',
    port: 3333,
    path: '/api/v1/admin/dashboard',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer test-token'
    }
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log('\n=== Test API Admin Dashboard ===');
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

async function runTests() {
  try {
    await testDashboardApi();
    await testAdminApi();
    await testKycApi();
    process.exit(0);
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

runTests();
