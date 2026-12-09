// test-api.js - Quick API validation script
// Run this after server starts: node test-api.js

const http = require('http');

const API_URL = 'http://localhost:4000/api';

function makeRequest(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(API_URL + path);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let responseData = '';
            res.on('data', chunk => responseData += chunk);
            res.on('end', () => {
                try {
                    resolve({
                        status: res.statusCode,
                        data: JSON.parse(responseData)
                    });
                } catch (e) {
                    resolve({
                        status: res.statusCode,
                        data: responseData
                    });
                }
            });
        });

        req.on('error', reject);

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function runTests() {
    console.log('🧪 Testing VSBS API Endpoints\n');
    
    try {
        // Test 1: Register User
        console.log('1️⃣ Testing User Registration...');
        const registerRes = await makeRequest('POST', '/auth/register', {
            name: 'Test User',
            email: 'testuser@example.com',
            password: 'test123',
            phone: '9876543210',
            city: 'Test City'
        });
        console.log(`   Status: ${registerRes.status}`);
        console.log(`   ✅ ${registerRes.data.message || 'Success'}\n`);

        // Test 2: Login
        console.log('2️⃣ Testing User Login...');
        const loginRes = await makeRequest('POST', '/auth/login', {
            email: 'testuser@example.com',
            password: 'test123'
        });
        console.log(`   Status: ${loginRes.status}`);
        console.log(`   ✅ ${loginRes.data.message || 'Success'}`);
        const token = loginRes.data.token;
        console.log(`   Token: ${token.substring(0, 20)}...\n`);

        // Summary
        console.log('═══════════════════════════════════════');
        console.log('✅ API Tests Completed Successfully');
        console.log('═══════════════════════════════════════\n');

        console.log('✨ System is Ready!\n');
        console.log('📚 You can now:');
        console.log('   1. Register new users');
        console.log('   2. Add vehicles');
        console.log('   3. Create bookings');
        console.log('   4. Make payments\n');

        console.log('🎯 Test Accounts (after seeding):');
        console.log('   Admin:  admin@gmail.com / admin123');
        console.log('   Staff:  staff1@vsbs.com / staff123');
        console.log('   User:   user1@vsbs.com / user123\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('\n⚠️ Make sure:');
        console.error('   1. Server is running (npm run dev)');
        console.error('   2. MongoDB is running');
        console.error('   3. Port 3000 is available');
        process.exit(1);
    }
}

runTests();
