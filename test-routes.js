// Route testing utility
const API_BASE = 'http://localhost:4000/api';

async function testRoute(method, endpoint, data = null, token = null) {
    const headers = {
        'Content-Type': 'application/json',
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const options = {
        method,
        headers,
    };
    
    if (data && method !== 'GET') {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(API_BASE + endpoint, options);
        const responseData = await response.json();
        
        console.log(`${method} ${endpoint}`);
        console.log(`  Status: ${response.status}`);
        console.log(`  Response:`, responseData);
        console.log('');
        
        return { status: response.status, data: responseData };
    } catch (error) {
        console.error(`${method} ${endpoint} - ERROR:`, error.message);
        console.log('');
        return { error: error.message };
    }
}

async function runTests() {
    console.log('========== TESTING ALL ROUTES ==========\n');
    
    // Test health endpoint
    console.log('--- HEALTH CHECK ---');
    await fetch('http://localhost:4000/health').then(r => r.json()).then(d => console.log('GET /health:', d)).catch(e => console.error('Error:', e));
    console.log('');
    
    // Test API info
    console.log('--- API INFO ---');
    await testRoute('GET', '');
    
    // Test auth routes (these won't have real tokens)
    console.log('--- PUBLIC ENDPOINTS (No Auth) ---');
    await testRoute('GET', '/service-centers');
    
    // For authenticated endpoints, we need a token
    // But we can test if the route exists by checking the error message
    console.log('--- PROTECTED ENDPOINTS (need auth token) ---');
    await testRoute('GET', '/vehicles');
    await testRoute('GET', '/bookings');
    await testRoute('GET', '/payments');
    await testRoute('GET', '/user/profile');
    
    console.log('========== TEST COMPLETE ==========');
}

// Run if called directly
if (typeof module !== 'undefined' && require.main === module) {
    runTests();
}
