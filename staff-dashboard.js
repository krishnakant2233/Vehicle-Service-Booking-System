// Staff Dashboard JavaScript
document.addEventListener('DOMContentLoaded', async () => {
    checkAuth();
    const user = getUser();
    
    if (!user || user.role !== 'staff') {
        window.location.href = 'login.html';
        return;
    }
    
    // Load initial data
    await loadAssignedBookings();
    await loadStaffProfile();

    // Setup profile form listener
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
});

// Load assigned bookings for staff
async function loadAssignedBookings() {
    const result = await apiRequest('/staff/assigned-bookings');
    const assignedBookingsList = document.getElementById('assignedBookingsList');
    
    if (result.error) {
        assignedBookingsList.innerHTML = '<p>No bookings assigned yet</p>';
        return;
    }
    
    if (result.length === 0) {
        assignedBookingsList.innerHTML = '<p>No bookings assigned yet</p>';
        return;
    }
    
    assignedBookingsList.innerHTML = result.map(booking => `
        <div class="booking-card">
            <h3>${booking.vehicleId?.registrationNumber} - ${booking.serviceType}</h3>
            <p><strong>Customer:</strong> ${booking.userId?.name}</p>
            <p><strong>Phone:</strong> ${booking.userId?.phone}</p>
            <p><strong>Location:</strong> ${booking.serviceLocation}</p>
            <p><strong>Date:</strong> ${formatDate(booking.bookingDate)}</p>
            <p><strong>Time:</strong> ${formatTime(booking.bookingTime)}</p>
            <p><strong>Vehicle:</strong> ${booking.vehicleId?.vehicleType} - ${booking.vehicleId?.modelName}</p>
            <p><strong>Notes:</strong> ${booking.notes || 'N/A'}</p>
            <p><strong>Estimated Cost:</strong> ₹${booking.estimatedCost}</p>
            <span class="badge badge-info">${booking.status}</span>
            ${booking.staffNotes ? `<p><strong>Service Notes:</strong> ${booking.staffNotes}</p>` : ''}
            ${booking.status !== 'Completed' && booking.status !== 'Cancelled' ? `
                <button onclick="openUpdateModal('${booking._id}')" class="btn btn-primary" style="margin-top: 10px; padding: 8px 15px;">Update Status</button>
            ` : ''}
        </div>
    `).join('');
}

// Open update modal
function openUpdateModal(bookingId) {
    const form = `
        <div id="updateModal" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                    background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.3); 
                    z-index: 1001; width: 90%; max-width: 500px;">
            <h3>Update Booking Status</h3>
            <div class="form-group">
                <label>Status</label>
                <select id="newStatus">
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                </select>
            </div>
            <div class="form-group">
                <label>Final Cost (₹)</label>
                <input type="number" id="finalCost" placeholder="Enter final cost" min="0" value="0">
            </div>
            <div class="form-group">
                <label>Service Notes</label>
                <textarea id="staffNotes" rows="4" placeholder="Enter service notes..." style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;"></textarea>
            </div>
            <button onclick="updateBookingStatus('${bookingId}')" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Update</button>
            <button onclick="closeModal()" class="btn btn-danger" style="width: 100%; margin-top: 10px;">Cancel</button>
        </div>
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;"></div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', form);
}

// Update booking status
async function updateBookingStatus(bookingId) {
    const status = document.getElementById('newStatus').value;
    const finalCost = parseFloat(document.getElementById('finalCost').value) || 0;
    const staffNotes = document.getElementById('staffNotes').value;
    
    const data = {
        status,
        finalCost,
        staffNotes
    };
    
    const result = await apiRequest(`/bookings/${bookingId}`, 'PUT', data);
    
    if (result.error) {
        alert('Error updating booking: ' + result.error);
    } else {
        alert('Booking updated successfully!');
        closeModal();
        await loadAssignedBookings();
    }
}

// Load staff profile
async function loadStaffProfile() {
    const result = await apiRequest('/user/profile');
    if (result.error) {
        return;
    }

    document.getElementById('profileName').value = result.name || '';
    document.getElementById('profileEmail').value = result.email || '';
    document.getElementById('profilePhone').value = result.phone || '';
    document.getElementById('profileAddress').value = result.address || '';
    document.getElementById('profileCity').value = result.city || '';
}

// Save staff profile
async function handleProfileUpdate(e) {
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

// Close modal
function closeModal() {
    const modal = document.getElementById('updateModal');
    if (modal) modal.parentElement.removeChild(modal);
    
    document.querySelectorAll('[style*="position: fixed"]').forEach(el => {
        if (el.style.zIndex === '1001' || el.style.zIndex === '1000') {
            el.remove();
        }
    });
}
