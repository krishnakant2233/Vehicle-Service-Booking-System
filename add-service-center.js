// Script to add a new service center
// Run with: node add-service-center.js

const API_BASE = 'http://localhost:4000/api';

async function addServiceCenter(centerData) {
    try {
        console.log('Adding service center...', centerData);
        
        const response = await fetch(`${API_BASE}/service-centers`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(centerData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            console.log('✓ Service center added successfully:');
            console.log(result);
            return result;
        } else {
            console.error('✗ Error:', result.error);
            return null;
        }
    } catch (error) {
        console.error('✗ Failed to add service center:', error);
        return null;
    }
}

// Example service centers to add
const newCenters = [
    {
        name: 'FixMyRide North',
        address: '999 North Street, North Point',
        city: 'Mumbai',
        phone: '9876543224',
        email: 'north@fixmyride.com',
        workingHours: '9:00 AM - 6:00 PM',
        services: ['Oil Change', 'Tire Replacement', 'General Checkup']
    },
    {
        name: 'FixMyRide South',
        address: '888 South Avenue, South Zone',
        city: 'Mumbai',
        phone: '9876543225',
        email: 'south@fixmyride.com',
        workingHours: '10:00 AM - 7:00 PM',
        services: ['Brake Service', 'Battery Change', 'Engine Repair']
    },
    {
        name: 'FixMyRide East',
        address: '777 East Boulevard, Eastern District',
        city: 'Mumbai',
        phone: '9876543226',
        email: 'east@fixmyride.com',
        workingHours: '8:00 AM - 8:00 PM',
        services: ['Oil Change', 'Tire Replacement', 'Brake Service', 'Battery Change']
    }
];

// Add all centers
async function addAllCenters() {
    console.log(`\n📍 Adding ${newCenters.length} service centers...\n`);
    
    for (const center of newCenters) {
        await addServiceCenter(center);
        console.log('');
    }
    
    console.log('✓ All service centers added!\n');
}

// Or add single center
async function addSingleCenter() {
    const customCenter = {
        name: 'FixMyRide Custom',
        address: '555 Custom Street, Custom Area',
        city: 'Mumbai',
        phone: '9999999999',
        email: 'custom@fixmyride.com',
        workingHours: '9:00 AM - 6:00 PM',
        services: ['Oil Change', 'Battery Change', 'General Checkup']
    };
    
    await addServiceCenter(customCenter);
}

// Uncomment to use:
// addAllCenters();
// addSingleCenter();

// Or export for use in other scripts
module.exports = { addServiceCenter };
