// Admin Dashboard JavaScript
let adminData = {
    users: [],
    bookings: []
};

document.addEventListener('DOMContentLoaded', async () => {
    checkAuth();
    const user = getUser();
    
    if (!user || user.role !== 'admin') {
        window.location.href = 'login.html';
        return;
    }
    
    // Load initial data
    await loadAdminDashboard();
    await loadAllUsers();
    await loadAllBookings();
    await loadAllStaff();
    
    showSection('dashboard');
});

// Load admin dashboard statistics
async function loadAdminDashboard() {
    const result = await apiRequest('/admin/dashboard');
    
    if (!result.error) {
        document.getElementById('totalUsers').textContent = result.totalUsers;
        document.getElementById('totalBookings').textContent = result.totalBookings;
        document.getElementById('completedBookings').textContent = result.completedBookings;
        document.getElementById('totalRevenue').textContent = '₹' + result.totalRevenue;
    }
}

// Load all users
async function loadAllUsers() {
    const result = await apiRequest('/admin/users');
    const usersTableBody = document.getElementById('usersTableBody');
    
    if (result.error) {
        console.error('Error loading users:', result.error);
        return;
    }
    
    adminData.users = result;
    
    usersTableBody.innerHTML = result.map(user => `
        <tr>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td><span class="badge badge-info">${user.role.toUpperCase()}</span></td>
            <td><span class="badge ${user.isActive ? 'badge-success' : 'badge-danger'}">${user.isActive ? 'Active' : 'Inactive'}</span></td>
            <td>
                <button onclick="editUser('${user._id}')" class="btn btn-primary" style="padding: 5px 10px; font-size: 0.9rem;">Edit</button>
                <button onclick="toggleUserStatus('${user._id}', ${user.isActive})" class="btn btn-danger" style="padding: 5px 10px; font-size: 0.9rem;">
                    ${user.isActive ? 'Disable' : 'Enable'}
                </button>
            </td>
        </tr>
    `).join('');
}

// Load all bookings
async function loadAllBookings() {
    const result = await apiRequest('/admin/all-bookings');
    const allBookingsList = document.getElementById('allBookingsList');
    
    if (result.error) {
        console.error('Error loading bookings:', result.error);
        return;
    }
    
    adminData.bookings = result;
    
    allBookingsList.innerHTML = result.map(booking => `
        <div class="booking-card">
            <h3>${booking.vehicleId?.registrationNumber} - ${booking.serviceType}</h3>
            <p><strong>Customer:</strong> ${booking.userId?.name} (${booking.userId?.email})</p>
            <p><strong>Location:</strong> ${booking.serviceLocation}</p>
            <p><strong>Date:</strong> ${formatDate(booking.bookingDate)}</p>
            <p><strong>Time:</strong> ${formatTime(booking.bookingTime)}</p>
            <p><strong>Estimated Cost:</strong> ₹${booking.estimatedCost}</p>
            <span class="badge badge-info">${booking.status}</span>
            <span class="badge badge-warning">${booking.paymentStatus}</span>
            ${booking.assignedStaff ? `
                <span class="badge badge-success">Assigned to: ${booking.assignedStaff?.name}</span>
            ` : `
                <button onclick="assignStaffModal('${booking._id}')" class="btn btn-primary" style="margin-top: 10px; padding: 5px 10px;">Assign Staff</button>
            `}
        </div>
    `).join('');
}

// Load all staff
async function loadAllStaff() {
    const result = await apiRequest('/admin/users');
    const staffTableBody = document.getElementById('staffTableBody');
    
    if (result.error) {
        console.error('Error loading staff:', result.error);
        return;
    }
    
    // Filter only staff members
    const staffMembers = result.filter(u => u.role === 'staff');
    
    staffTableBody.innerHTML = staffMembers.map(staff => `
        <tr>
            <td>${staff.name}</td>
            <td>${staff.email}</td>
            <td>${staff.phone}</td>
            <td><span class="badge ${staff.isActive ? 'badge-success' : 'badge-danger'}">${staff.isActive ? 'Active' : 'Inactive'}</span></td>
            <td>
                <button onclick="editUser('${staff._id}')" class="btn btn-primary" style="padding: 5px 10px; font-size: 0.9rem;">Edit</button>
                <button onclick="toggleUserStatus('${staff._id}', ${staff.isActive})" class="btn btn-danger" style="padding: 5px 10px; font-size: 0.9rem;">
                    ${staff.isActive ? 'Disable' : 'Enable'}
                </button>
            </td>
        </tr>
    `).join('');
}

// Edit user
function editUser(userId) {
    const user = adminData.users.find(u => u._id === userId);
    if (!user) return;
    
    const form = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                    background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.3); 
                    z-index: 1001; width: 90%; max-width: 500px;">
            <h3>Edit User</h3>
            <div class="form-group">
                <label>Name</label>
                <input type="text" id="editName" value="${user.name}">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="editEmail" value="${user.email}" disabled>
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="text" id="editPhone" value="${user.phone}">
            </div>
            <div class="form-group">
                <label>Role</label>
                <select id="editRole">
                    <option value="user" ${user.role === 'user' ? 'selected' : ''}>User</option>
                    <option value="staff" ${user.role === 'staff' ? 'selected' : ''}>Staff</option>
                    <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
                </select>
            </div>
            <div class="form-group">
                <label>City</label>
                <input type="text" id="editCity" value="${user.city}">
            </div>
            <button onclick="saveUserChanges('${user._id}')" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Save</button>
            <button onclick="closeModal()" class="btn btn-danger" style="width: 100%; margin-top: 10px;">Cancel</button>
        </div>
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;"></div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', form);
}

// Save user changes
async function saveUserChanges(userId) {
    const data = {
        name: document.getElementById('editName').value,
        phone: document.getElementById('editPhone').value,
        role: document.getElementById('editRole').value,
        city: document.getElementById('editCity').value
    };
    
    const result = await apiRequest(`/admin/users/${userId}`, 'PUT', data);
    
    if (result.error) {
        alert('Error updating user: ' + result.error);
    } else {
        alert('User updated successfully!');
        closeModal();
        await loadAllUsers();
        await loadAllStaff();
    }
}

// Show create user modal
function showCreateUserModal() {
    const form = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                    background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.3); 
                    z-index: 1001; width: 90%; max-width: 500px;">
            <h3>Create New Account</h3>
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" id="createName" placeholder="Enter name" required>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="createEmail" placeholder="Enter email" required>
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="text" id="createPhone" placeholder="Enter 10-digit phone" maxlength="10" required>
            </div>
            <div class="form-group">
                <label>City</label>
                <input type="text" id="createCity" placeholder="Enter city" required>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="createPassword" placeholder="Enter password (min 6 chars)" required>
            </div>
            <div class="form-group">
                <label>Account Type</label>
                <select id="createRole" required>
                    <option value="">Select Account Type</option>
                    <option value="user">User</option>
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <button onclick="createNewAccount()" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Create Account</button>
            <button onclick="closeModal()" class="btn btn-danger" style="width: 100%; margin-top: 10px;">Cancel</button>
        </div>
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;"></div>
    `;
    document.body.insertAdjacentHTML('beforeend', form);
}

// Show create staff modal
function showCreateStaffModal() {
    const form = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                    background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.3); 
                    z-index: 1001; width: 90%; max-width: 500px;">
            <h3>Create New Staff Account</h3>
            <div class="form-group">
                <label>Full Name</label>
                <input type="text" id="createStaffName" placeholder="Enter staff name" required>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="createStaffEmail" placeholder="Enter email" required>
            </div>
            <div class="form-group">
                <label>Phone</label>
                <input type="text" id="createStaffPhone" placeholder="Enter 10-digit phone" maxlength="10" required>
            </div>
            <div class="form-group">
                <label>City</label>
                <input type="text" id="createStaffCity" placeholder="Enter city" required>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" id="createStaffPassword" placeholder="Enter password (min 6 chars)" required>
            </div>
            <button onclick="createNewStaff()" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Create Staff</button>
            <button onclick="closeModal()" class="btn btn-danger" style="width: 100%; margin-top: 10px;">Cancel</button>
        </div>
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;"></div>
    `;
    document.body.insertAdjacentHTML('beforeend', form);
}

// Create new account
async function createNewAccount() {
    const name = document.getElementById('createName').value;
    const email = document.getElementById('createEmail').value;
    const phone = document.getElementById('createPhone').value;
    const city = document.getElementById('createCity').value;
    const password = document.getElementById('createPassword').value;
    const role = document.getElementById('createRole').value;
    
    if (!name || !email || !phone || !city || !password || !role) {
        alert('Please fill in all fields');
        return;
    }
    
    if (phone.length !== 10) {
        alert('Phone number must be 10 digits');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }
    
    const result = await apiRequest('/admin/create-user', 'POST', {
        name, email, phone, city, password, role
    });
    
    if (result.error) {
        alert('Error creating account: ' + result.error);
    } else {
        alert('Account created successfully!');
        closeModal();
        await loadAllUsers();
        await loadAllStaff();
    }
}

// Create new staff
async function createNewStaff() {
    const name = document.getElementById('createStaffName').value;
    const email = document.getElementById('createStaffEmail').value;
    const phone = document.getElementById('createStaffPhone').value;
    const city = document.getElementById('createStaffCity').value;
    const password = document.getElementById('createStaffPassword').value;
    
    if (!name || !email || !phone || !city || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    if (phone.length !== 10) {
        alert('Phone number must be 10 digits');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }
    
    const result = await apiRequest('/admin/create-user', 'POST', {
        name, email, phone, city, password, role: 'staff'
    });
    
    if (result.error) {
        alert('Error creating staff: ' + result.error);
    } else {
        alert('Staff account created successfully!');
        closeModal();
        await loadAllUsers();
        await loadAllStaff();
    }
}

// Toggle user status
async function toggleUserStatus(userId, isActive) {
    const result = await apiRequest(`/admin/users/${userId}`, 'PUT', {
        isActive: !isActive
    });
    
    if (result.error) {
        alert('Error updating user status: ' + result.error);
    } else {
        alert('User status updated successfully!');
        await loadAllUsers();
        await loadAllStaff();
    }
}

// Assign staff modal
function assignStaffModal(bookingId) {
    const staffList = adminData.users.filter(u => u.role === 'staff');
    
    const form = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                    background: white; padding: 30px; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.3); 
                    z-index: 1001; width: 90%; max-width: 400px;">
            <h3>Assign Staff Member</h3>
            <select id="staffSelect" style="width: 100%; padding: 10px; margin: 10px 0;">
                <option value="">Select Staff...</option>
                ${staffList.map(staff => `<option value="${staff._id}">${staff.name} - ${staff.email}</option>`).join('')}
            </select>
            <button onclick="confirmAssignStaff('${bookingId}')" class="btn btn-primary" style="width: 100%; margin-top: 10px;">Assign</button>
            <button onclick="closeModal()" class="btn btn-danger" style="width: 100%; margin-top: 10px;">Cancel</button>
        </div>
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000;"></div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', form);
}

// Confirm assign staff
async function confirmAssignStaff(bookingId) {
    const staffId = document.getElementById('staffSelect').value;
    
    if (!staffId) {
        alert('Please select a staff member');
        return;
    }
    
    const result = await apiRequest(`/admin/assign-staff/${bookingId}`, 'PUT', {
        staffId
    });
    
    if (result.error) {
        alert('Error assigning staff: ' + result.error);
    } else {
        alert('Staff assigned successfully!');
        closeModal();
        await loadAllBookings();
    }
}

// Close modal
function closeModal() {
    document.querySelectorAll('[style*="position: fixed"]').forEach(el => {
        if (el.style.zIndex === '1001') el.remove();
    });
    document.querySelectorAll('[style*="position: fixed"]').forEach(el => {
        if (el.style.zIndex === '1000') el.remove();
    });
}
