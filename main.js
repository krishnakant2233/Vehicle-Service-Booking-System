// Main JavaScript File
const API_BASE = 'http://localhost:4000/api';

// Get token from localStorage
function getToken() {
    return localStorage.getItem('token');
}

// Get user from localStorage
function getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Check if user is logged in
function checkAuth() {
    const token = getToken();
    if (!token) {
        // Redirect to login if not on public pages
        const publicPages = ['index.html', 'login.html', 'register.html'];
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        if (!publicPages.includes(currentPage)) {
            window.location.href = 'login.html';
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Make API request with token
async function apiRequest(endpoint, method = 'GET', data = null) {
    const headers = {
        'Content-Type': 'application/json',
    };
    
    const token = getToken();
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
        const fullUrl = API_BASE + endpoint;
        console.log(`[API Request] ${method} ${fullUrl}`);
        
        const response = await fetch(fullUrl, options);
        const responseData = await response.json();
        
        console.log(`[API Response] Status: ${response.status}`, responseData);
        
        if (response.status === 401) {
            console.warn('[AUTH ERROR] Invalid or missing token');
            logout();
            return { error: 'Unauthorized - Please login again' };
        }
        
        if (!response.ok && responseData.error) {
            if (response.status === 404) {
                console.error(`[API 404 ERROR] Route not found: ${method} ${endpoint}`);
                console.error('Available routes: GET /api');
                return { error: `Route not found: ${endpoint}`, path: responseData.path };
            }
            console.error(`[API Error] ${response.status}: ${responseData.error}`);
            return responseData;
        }
        
        return responseData;
    } catch (error) {
        console.error('[API Exception]', error);
        console.error('Make sure server is running at http://localhost:4000');
        return { error: error.message };
    }
}

// Show message
function showMessage(elementId, message, type = 'error') {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = `message ${type}`;
        element.style.display = 'block';
        
        // Auto-hide success messages after 5 seconds
        if (type === 'success') {
            setTimeout(() => {
                element.style.display = 'none';
            }, 5000);
        }
    }
}

// Format date
function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Format time
function formatTime(time) {
    if (!time) return '';
    return time.substring(0, 5);
}

// Show/Hide dashboard sections
function showSection(sectionId, clickedElement) {
    // Hide all sections
    const sections = document.querySelectorAll('.dashboard-section');
    sections.forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.style.display = 'block';
        
        // Special handling for newbooking section - populate vehicle dropdown
        if (sectionId === 'newbooking' && typeof populateVehicleDropdown === 'function') {
            // Ensure vehicles are loaded before populating dropdown
            if (typeof userVehicles !== 'undefined' && userVehicles.length > 0) {
                populateVehicleDropdown();
            } else {
                // If vehicles not loaded yet, try to load them
                setTimeout(() => {
                    if (typeof populateVehicleDropdown === 'function') {
                        populateVehicleDropdown();
                    }
                }, 100);
            }
        }
    }
    
    // Update active menu item
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.classList.remove('active');
    });
    
    // Add active class to clicked element
    if (clickedElement) {
        clickedElement.classList.add('active');
    }
}

// Hamburger menu toggle
document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
        });
    }
    
    // Check authentication on page load
    checkAuth();
});
