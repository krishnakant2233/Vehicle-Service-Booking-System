// Dashboard JavaScript
let currentUser = null;
let userVehicles = []; // Store vehicles globally

// Diagnostic logging
console.log('✓ Dashboard.js loaded at', new Date().toISOString());

// Helper function to verify DOM elements exist
function verifyDOM() {
    const elements = [
        'serviceLocation', 'addressDisplay', 'displayAddress',
        'preferredTimeGroup', 'bookingTime', 'newBookingForm'
    ];
    
    console.log('DOM Verification:');
    elements.forEach(id => {
        const el = document.getElementById(id);
        console.log(`  ${id}: ${el ? '✓' : '✗ NOT FOUND'}`);
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    checkAuth();
    currentUser = getUser();
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    // Load initial data
    await loadDashboardData();
    await loadVehicles();
    await loadBookings();
    await loadPayments();
    
    // Set profile data
    await loadProfile();
    
    // Setup event listeners
    setupEventListeners();
    
    // Verify DOM elements are available
    verifyDOM();
    
    // Show dashboard by default
    showSection('dashboard', null);
});

// Setup event listeners
function setupEventListeners() {
    const addVehicleForm = document.getElementById('addVehicleForm');
    if (addVehicleForm) {
        addVehicleForm.addEventListener('submit', handleAddVehicle);
    }
    
    const newBookingForm = document.getElementById('newBookingForm');
    if (newBookingForm) {
        newBookingForm.addEventListener('submit', handleNewBooking);
    }
    
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleUpdateProfile);
    }
}

// Handle service location change
function handleLocationChange() {
    const locationSelect = document.getElementById('serviceLocation');
    const addressDisplay = document.getElementById('addressDisplay');
    const displayAddress = document.getElementById('displayAddress');
    const bookingTime = document.getElementById('bookingTime');

    console.log(`Location changed to: ${locationSelect?.value || 'unknown'}`);

    if (locationSelect.value === 'Doorstep') {
        console.log('Showing doorstep address option');
        // Show address display and preferred time
        if (addressDisplay) addressDisplay.style.display = 'block';
        if (bookingTime) bookingTime.required = true;

        // Get customer address from profile
        const profileAddress = document.getElementById('profileAddress').value;
        const profileCity = document.getElementById('profileCity').value;

        if (profileAddress && profileCity) {
            displayAddress.innerHTML = `<strong>${profileAddress}</strong><br/>${profileCity}`;
        } else {
            displayAddress.innerHTML = '<em style="color: #dc3545;">Please update your address in the Profile section first</em>';
        }
    } else {
        console.log('Hiding location-specific options');
        if (addressDisplay) addressDisplay.style.display = 'none';
        if (bookingTime) bookingTime.required = true;
    }
}

// Load dashboard statistics
async function loadDashboardData() {
    const vehicleCount = await apiRequest('/vehicles');
    const bookings = await apiRequest('/bookings');
    
    if (!vehicleCount.error) {
        document.getElementById('vehicleCount').textContent = vehicleCount.length;
    }
    
    if (!bookings.error) {
        // Count active bookings (exclude cancelled)
        const activeBookings = bookings.filter(b => b.status !== 'Cancelled');
        document.getElementById('bookingCount').textContent = activeBookings.length;
        const completed = bookings.filter(b => b.status === 'Completed').length;
        document.getElementById('completedCount').textContent = completed;
    }
}

// Load vehicles
async function loadVehicles() {
    const result = await apiRequest('/vehicles');
    const vehiclesList = document.getElementById('vehiclesList');
    const bookingVehicleSelect = document.getElementById('bookingVehicle');
    
    if (result.error) {
        showMessage('vehicleMessage', result.error, 'error');
        return;
    }
    
    // Store vehicles globally
    userVehicles = result;
    
    // Update vehicles list
    if (vehiclesList) {
        vehiclesList.innerHTML = result.map(vehicle => `
            <div class="vehicle-card">
                <h3>${vehicle.vehicleType} - ${vehicle.registrationNumber}</h3>
                <p><strong>Model:</strong> ${vehicle.modelName}</p>
                <p><strong>Year:</strong> ${vehicle.manufacturingYear}</p>
                <p><strong>Color:</strong> ${vehicle.color || 'N/A'}</p>
                <span class="badge badge-success">${vehicle.status}</span>
            </div>
        `).join('');
    }
    
    // Update booking vehicle dropdown immediately
    if (bookingVehicleSelect) {
        bookingVehicleSelect.innerHTML = '<option value="">Choose Vehicle...</option>' +
            result.map(v => `<option value="${v._id}">${v.registrationNumber} - ${v.vehicleType}</option>`).join('');
    }
}

// Populate vehicle dropdown
function populateVehicleDropdown() {
    const bookingVehicleSelect = document.getElementById('bookingVehicle');
    if (bookingVehicleSelect) {
        if (userVehicles && userVehicles.length > 0) {
            bookingVehicleSelect.innerHTML = '<option value="">Choose Vehicle...</option>' +
                userVehicles.map(v => `<option value="${v._id}">${v.registrationNumber} - ${v.vehicleType}</option>`).join('');
        } else {
            // If no vehicles loaded yet, show loading option
            bookingVehicleSelect.innerHTML = '<option value="">Loading vehicles...</option>';
            // Try again in a moment
            setTimeout(() => {
                if (userVehicles && userVehicles.length > 0) {
                    populateVehicleDropdown();
                } else {
                    bookingVehicleSelect.innerHTML = '<option value="">No vehicles found. Add a vehicle first.</option>';
                }
            }, 500);
        }
    }
}


// Load bookings
async function loadBookings() {
    const result = await apiRequest('/bookings');
    const bookingsList = document.getElementById('bookingsList');
    
    if (result.error) {
        if (bookingsList) {
            bookingsList.innerHTML = '<p>No bookings found</p>';
        }
        return;
    }
    
    if (bookingsList) {
        bookingsList.innerHTML = result.map(booking => `
            <div class="booking-card">
                <h3>${booking.vehicleId?.registrationNumber} - ${booking.serviceType}</h3>
                <p><strong>Location:</strong> ${booking.serviceLocation}</p>
                <p><strong>Date:</strong> ${formatDate(booking.bookingDate)}</p>
                <p><strong>Time:</strong> ${formatTime(booking.bookingTime)}</p>
                <p><strong>Notes:</strong> ${booking.notes || 'N/A'}</p>
                <p><strong>Estimated Cost:</strong> ₹${booking.estimatedCost}</p>
                <span class="badge badge-info">${booking.status}</span>
                ${booking.status === 'Completed' ? `
                    <span class="badge badge-success">Paid: ₹${booking.finalCost}</span>
                ` : booking.status === 'Cancelled' ? `
                    <span class="badge badge-danger">Cancelled</span>
                ` : `
                    ${booking.paymentStatus === 'Pending' && booking.status !== 'Cancelled' ? `
                        <button onclick="goToPayment('${booking._id}', ${booking.estimatedCost})" class="btn btn-primary" style="margin-top: 10px;">Make Payment</button>
                    ` : ''}
                    ${booking.status === 'Pending' ? `
                        <button onclick="cancelBooking('${booking._id}')" class="btn btn-danger" style="margin-top: 10px; margin-left: 10px;">Cancel Booking</button>
                    ` : ''}
                `}
            </div>
        `).join('');
    }
}

// Load profile
async function loadProfile() {
    const result = await apiRequest('/user/profile');
    
    if (!result.error) {
        document.getElementById('profileName').value = result.name || '';
        document.getElementById('profileEmail').value = result.email || '';
        document.getElementById('profilePhone').value = result.phone || '';
        document.getElementById('profileAddress').value = result.address || '';
        document.getElementById('profileCity').value = result.city || '';
    }
}

// Add vehicle
async function handleAddVehicle(e) {
    e.preventDefault();
    
    const data = {
        vehicleType: document.getElementById('vehicleType').value,
        registrationNumber: document.getElementById('registrationNumber').value,
        modelName: document.getElementById('modelName').value,
        manufacturingYear: parseInt(document.getElementById('manufacturingYear').value),
        color: document.getElementById('color').value
    };
    
    const result = await apiRequest('/vehicles', 'POST', data);
    
    if (result.error) {
        showMessage('vehicleMessage', result.error, 'error');
    } else {
        showMessage('vehicleMessage', 'Vehicle added successfully!', 'success');
        document.getElementById('addVehicleForm').reset();
        await loadVehicles();
        setTimeout(() => showSection('vehicles', null), 1500);
    }
}

// Create new booking
async function handleNewBooking(e) {
    e.preventDefault();
    
    const data = {
        vehicleId: document.getElementById('bookingVehicle').value,
        serviceType: document.getElementById('serviceType').value,
        serviceLocation: document.getElementById('serviceLocation').value,
        bookingDate: document.getElementById('bookingDate').value,
        bookingTime: document.getElementById('bookingTime').value,
        notes: document.getElementById('bookingNotes').value,
        estimatedCost: 500
    };
    
    const result = await apiRequest('/bookings', 'POST', data);
    
    if (result.error) {
        showMessage('bookingMessage', result.error, 'error');
    } else {
        showMessage('bookingMessage', 'Booking created successfully!', 'success');
        document.getElementById('newBookingForm').reset();
        await loadBookings();
        setTimeout(() => showSection('bookings', null), 1500);
    }
}

// Update profile
async function handleUpdateProfile(e) {
    e.preventDefault();
    
    const data = {
        name: document.getElementById('profileName').value,
        phone: document.getElementById('profilePhone').value,
        address: document.getElementById('profileAddress').value,
        city: document.getElementById('profileCity').value
    };
    
    const result = await apiRequest('/user/profile', 'PUT', data);
    
    if (result.error) {
        showMessage('profileMessage', result.error, 'error');
    } else {
        showMessage('profileMessage', 'Profile updated successfully!', 'success');
    }
}

// Go to payment
function goToPayment(bookingId, amount) {
    // Create a simple payment page
    const paymentForm = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                    background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.3); 
                    z-index: 1001; width: 90%; max-width: 400px;">
            <h3>Payment</h3>
            <p>Amount: ₹${amount}</p>
            <select id="paymentMethod" style="width: 100%; padding: 10px; margin: 10px 0;">
                <option value="">Select Payment Method</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="UPI">UPI</option>
                <option value="Net Banking">Net Banking</option>
            </select>
            <button onclick="processPayment('${bookingId}', ${amount})" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Pay Now</button>
            <button onclick="closePayment()" class="btn btn-danger" style="width: 100%; margin-top: 10px;">Cancel</button>
        </div>
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;"></div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', paymentForm);
}

function closePayment() {
    const overlay = document.querySelector('[style*="position: fixed"]');
    if (overlay) overlay.remove();
}

// Cancel booking
async function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
        return;
    }
    
    try {
        console.log('Cancelling booking:', bookingId);
        const result = await apiRequest(`/bookings/${bookingId}`, 'PUT', { status: 'Cancelled' });
        
        if (result.error) {
            alert('Error cancelling booking: ' + result.error);
            console.error('Cancel booking error:', result.error);
        } else {
            alert('Booking cancelled successfully!');
            console.log('Booking cancelled successfully');
            // Reload bookings to show updated status
            await loadBookings();
        }
    } catch (error) {
        console.error('Error cancelling booking:', error);
        alert('Error cancelling booking: ' + error.message);
    }
}

async function processPayment(bookingId, amount) {
    const method = document.getElementById('paymentMethod').value;
    
    if (!method) {
        alert('Please select payment method');
        return;
    }
    
    const result = await apiRequest('/payments', 'POST', {
        bookingId,
        amount,
        paymentMethod: method
    });
    
    if (result.error) {
        alert('Payment failed: ' + result.error);
    } else {
        alert('Payment successful! Transaction ID: ' + result.transactionId);
        closePayment();
        await loadBookings();
        await loadPayments();
    }
}

// Load payment details
async function loadPayments() {
    const result = await apiRequest('/payments');
    const paymentsList = document.getElementById('paymentsList');
    
    if (result.error) {
        if (paymentsList) {
            paymentsList.innerHTML = '<p>No payment records found</p>';
        }
        return;
    }
    
    // Calculate statistics
    let totalAmount = 0;
    let completedCount = 0;
    let pendingCount = 0;
    
    result.forEach(payment => {
        if (payment.status === 'Completed') {
            totalAmount += payment.amount;
            completedCount++;
        } else if (payment.status === 'Pending') {
            pendingCount++;
        }
    });
    
    // Update statistics
    document.getElementById('totalPayments').textContent = '₹' + totalAmount.toLocaleString('en-IN');
    document.getElementById('completedPayments').textContent = completedCount;
    document.getElementById('pendingPayments').textContent = pendingCount;
    
    // Display payment list
    if (paymentsList) {
        if (result.length === 0) {
            paymentsList.innerHTML = '<p style="text-align: center; padding: 20px;">No payments yet</p>';
        } else {
            paymentsList.innerHTML = '<table class="payments-table" style="width: 100%; border-collapse: collapse;">' +
                '<thead>' +
                '<tr style="background-color: #f8f9fa; border-bottom: 2px solid #dee2e6;">' +
                '<th style="padding: 12px; text-align: left; font-weight: 600;">Transaction ID</th>' +
                '<th style="padding: 12px; text-align: left; font-weight: 600;">Service Type</th>' +
                '<th style="padding: 12px; text-align: left; font-weight: 600;">Amount</th>' +
                '<th style="padding: 12px; text-align: left; font-weight: 600;">Method</th>' +
                '<th style="padding: 12px; text-align: left; font-weight: 600;">Status</th>' +
                '<th style="padding: 12px; text-align: left; font-weight: 600;">Date</th>' +
                '</tr>' +
                '</thead>' +
                '<tbody>' +
                result.map(payment => `
                    <tr style="border-bottom: 1px solid #dee2e6; hover-effect: true;">
                        <td style="padding: 12px;">
                            <strong>${payment.transactionId || 'N/A'}</strong>
                        </td>
                        <td style="padding: 12px;">
                            ${payment.bookingId?.serviceType || 'N/A'}
                        </td>
                        <td style="padding: 12px;">
                            <strong>₹${payment.amount.toLocaleString('en-IN')}</strong>
                        </td>
                        <td style="padding: 12px;">
                            ${payment.paymentMethod}
                        </td>
                        <td style="padding: 12px;">
                            <span class="badge badge-${payment.status === 'Completed' ? 'success' : payment.status === 'Pending' ? 'warning' : 'danger'}">
                                ${payment.status}
                            </span>
                        </td>
                        <td style="padding: 12px;">
                            ${formatDate(payment.paidAt || payment.createdAt)}
                        </td>
                    </tr>
                `).join('') +
                '</tbody>' +
                '</table>';
        }
    }
}
