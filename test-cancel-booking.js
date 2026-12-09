// Test script to verify booking cancellation functionality
// Run with: node test-cancel-booking.js

const API_BASE = 'http://localhost:4000/api';

async function testCancelBooking() {
    console.log('🧪 Testing Booking Cancellation Functionality\n');

    try {
        // First, get all bookings to see current state
        console.log('1. Fetching current bookings...');
        const bookingsResponse = await fetch(`${API_BASE}/bookings`, {
            headers: {
                'Authorization': 'Bearer YOUR_TOKEN_HERE' // You'll need to replace this
            }
        });

        if (!bookingsResponse.ok) {
            console.log('❌ Could not fetch bookings. Make sure you\'re logged in and have bookings.');
            console.log('   Get your token from browser dev tools after logging in.');
            return;
        }

        const bookings = await bookingsResponse.json();
        console.log(`✅ Found ${bookings.length} bookings`);

        // Find a pending booking to cancel
        const pendingBooking = bookings.find(b => b.status === 'Pending');
        if (!pendingBooking) {
            console.log('❌ No pending bookings found to cancel.');
            console.log('   Create a new booking first, then run this test.');
            return;
        }

        console.log(`\n2. Found pending booking: ${pendingBooking._id}`);
        console.log(`   Service: ${pendingBooking.serviceType}`);
        console.log(`   Status: ${pendingBooking.status}`);

        // Cancel the booking
        console.log('\n3. Cancelling booking...');
        const cancelResponse = await fetch(`${API_BASE}/bookings/${pendingBooking._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer YOUR_TOKEN_HERE' // Replace with your token
            },
            body: JSON.stringify({ status: 'Cancelled' })
        });

        const cancelResult = await cancelResponse.json();

        if (cancelResponse.ok) {
            console.log('✅ Booking cancelled successfully!');
            console.log('   Response:', cancelResult);
        } else {
            console.log('❌ Failed to cancel booking:', cancelResult.error);
        }

        // Verify the cancellation
        console.log('\n4. Verifying cancellation...');
        const verifyResponse = await fetch(`${API_BASE}/bookings`, {
            headers: {
                'Authorization': 'Bearer YOUR_TOKEN_HERE'
            }
        });

        const updatedBookings = await verifyResponse.json();
        const cancelledBooking = updatedBookings.find(b => b._id === pendingBooking._id);

        if (cancelledBooking && cancelledBooking.status === 'Cancelled') {
            console.log('✅ Cancellation verified! Booking status is now "Cancelled"');
        } else {
            console.log('❌ Cancellation verification failed');
            console.log('   Booking status:', cancelledBooking?.status);
        }

    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }

    console.log('\n📋 Test completed!');
    console.log('\n💡 To get your auth token:');
    console.log('   1. Log in to dashboard');
    console.log('   2. Open Dev Tools (F12)');
    console.log('   3. Go to Application/Storage > Local Storage');
    console.log('   4. Find the "token" key and copy its value');
    console.log('   5. Replace YOUR_TOKEN_HERE in this script');
}

// Uncomment to run the test
// testCancelBooking();

console.log('🚀 Booking Cancellation Test Script Loaded');
console.log('   Uncomment testCancelBooking() to run the test');
console.log('   Make sure to replace YOUR_TOKEN_HERE with your auth token');

module.exports = { testCancelBooking };