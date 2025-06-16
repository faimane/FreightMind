// Global state
let currentUser = null;
let authToken = null;
let currentScreen = 'login-screen';
let trackingInterval = null;

// API Configuration
const API_BASE_URL = window.location.hostname === 'localhost' ? 'http://localhost:8000' : '';

// Utility functions
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
    currentScreen = screenId;
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// API functions
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(authToken && { Authorization: `Bearer ${authToken}` }),
            ...options.headers,
        },
        ...options,
    };

    try {
        const response = await fetch(url, config);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error(`API request failed: ${endpoint}`, error);
        throw error;
    }
}

// Authentication
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        
        authToken = response.token;
        currentUser = response.user;
        
        // Store in localStorage
        localStorage.setItem('auth_token', authToken);
        localStorage.setItem('user_data', JSON.stringify(currentUser));
        
        // Update UI
        document.getElementById('driver-name').textContent = currentUser.firstName || 'Driver';
        showScreen('dashboard-screen');
        loadShipments();
        
        showNotification('Login successful!', 'success');
    } catch (error) {
        showNotification(error.message || 'Login failed', 'error');
    }
});

async function logout() {
    try {
        await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    // Clear local data
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    authToken = null;
    currentUser = null;
    
    // Stop tracking if active
    if (trackingInterval) {
        clearInterval(trackingInterval);
        trackingInterval = null;
    }
    
    showScreen('login-screen');
    showNotification('Logged out successfully', 'info');
}

// Shipments
async function loadShipments() {
    try {
        const shipments = await apiRequest('/api/shipments');
        displayShipments(shipments);
    } catch (error) {
        console.error('Failed to load shipments:', error);
        showNotification('Failed to load shipments', 'error');
        document.getElementById('no-shipments').style.display = 'block';
    }
}

function displayShipments(shipments) {
    const container = document.getElementById('shipments-list');
    const noShipmentsDiv = document.getElementById('no-shipments');
    
    if (shipments.length === 0) {
        container.innerHTML = '';
        noShipmentsDiv.style.display = 'block';
        return;
    }
    
    noShipmentsDiv.style.display = 'none';
    container.innerHTML = shipments.map(shipment => `
        <div class="shipment-card" onclick="viewShipmentDetails(${shipment.id})">
            <div class="shipment-header">
                <h3>#${shipment.id}</h3>
                <span class="status-badge status-${shipment.status}">${shipment.status.toUpperCase()}</span>
            </div>
            <div class="shipment-route">
                <div class="route-point">
                    <label>FROM</label>
                    <span>${shipment.origin}</span>
                </div>
                <i class="fas fa-arrow-right route-arrow"></i>
                <div class="route-point">
                    <label>TO</label>
                    <span>${shipment.destination}</span>
                </div>
            </div>
            <div class="shipment-footer">
                <span class="eta">ETA: ${new Date(shipment.eta).toLocaleDateString()}</span>
                ${shipment.customer ? `<span class="customer">${shipment.customer}</span>` : ''}
            </div>
        </div>
    `).join('');
}

async function viewShipmentDetails(shipmentId) {
    try {
        const shipments = await apiRequest('/api/shipments');
        const shipment = shipments.find(s => s.id === shipmentId);
        
        if (!shipment) {
            showNotification('Shipment not found', 'error');
            return;
        }
        
        displayShipmentDetails(shipment);
        showScreen('shipment-details-screen');
    } catch (error) {
        showNotification('Failed to load shipment details', 'error');
    }
}

function displayShipmentDetails(shipment) {
    document.getElementById('shipment-title').textContent = `Shipment #${shipment.id}`;
    
    const content = document.getElementById('shipment-details-content');
    content.innerHTML = `
        <div class="details-card">
            <div class="details-header">
                <span class="status-badge status-${shipment.status}">${shipment.status.toUpperCase()}</span>
            </div>
            
            <div class="details-section">
                <h3>Route Information</h3>
                <div class="route-details">
                    <div class="route-point">
                        <label>FROM</label>
                        <span>${shipment.origin}</span>
                    </div>
                    <i class="fas fa-arrow-right"></i>
                    <div class="route-point">
                        <label>TO</label>
                        <span>${shipment.destination}</span>
                    </div>
                </div>
            </div>
            
            <div class="details-section">
                <h3>Shipment Details</h3>
                <div class="detail-row">
                    <span>ETA:</span>
                    <span>${new Date(shipment.eta).toLocaleDateString()}</span>
                </div>
                <div class="detail-row">
                    <span>Weight:</span>
                    <span>${shipment.weight || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span>Customer:</span>
                    <span>${shipment.customer || 'N/A'}</span>
                </div>
                <div class="detail-row">
                    <span>Reference:</span>
                    <span>${shipment.reference || 'N/A'}</span>
                </div>
            </div>
            
            ${shipment.status !== 'delivered' ? `
                <button class="btn btn-success" onclick="markAsDelivered(${shipment.id})">
                    Mark as Delivered
                </button>
            ` : ''}
            
            <button class="btn btn-primary" onclick="showUploadPOD(${shipment.id})">
                <i class="fas fa-camera"></i> Upload POD
            </button>
        </div>
    `;
}

async function markAsDelivered(shipmentId) {
    if (!confirm('Are you sure you want to mark this shipment as delivered?')) {
        return;
    }
    
    try {
        await apiRequest(`/api/shipments/${shipmentId}/delivered`, {
            method: 'PUT',
        });
        
        showNotification('Shipment marked as delivered!', 'success');
        loadShipments();
        showScreen('dashboard-screen');
    } catch (error) {
        showNotification('Failed to update shipment status', 'error');
    }
}

// GPS Tracking
document.getElementById('tracking-toggle').addEventListener('change', (e) => {
    if (e.target.checked) {
        startTracking();
    } else {
        stopTracking();
    }
});

function startTracking() {
    if (!navigator.geolocation) {
        showNotification('Geolocation is not supported by this browser', 'error');
        document.getElementById('tracking-toggle').checked = false;
        return;
    }
    
    // Update UI
    document.getElementById('tracking-status').textContent = 'Active';
    document.getElementById('tracking-description').textContent = 'Your location is being shared with dispatch in real-time';
    
    // Start position updates
    trackingInterval = setInterval(async () => {
        try {
            const position = await getCurrentPosition();
            await updateGPSPosition(position);
            displayCurrentLocation(position);
        } catch (error) {
            console.error('Tracking error:', error);
        }
    }, 30000); // Every 30 seconds
    
    // Get initial position
    getCurrentPosition().then(position => {
        displayCurrentLocation(position);
        updateGPSPosition(position);
    }).catch(error => {
        showNotification('Failed to get current location', 'error');
    });
    
    showNotification('Live tracking started', 'success');
}

function stopTracking() {
    if (trackingInterval) {
        clearInterval(trackingInterval);
        trackingInterval = null;
    }
    
    // Update UI
    document.getElementById('tracking-status').textContent = 'Inactive';
    document.getElementById('tracking-description').textContent = 'Enable tracking to share your location with dispatch';
    
    showNotification('Live tracking stopped', 'info');
}

function getCurrentPosition() {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            (position) => resolve(position),
            (error) => reject(error),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
    });
}

async function updateGPSPosition(position) {
    try {
        const positionData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
        };
        
        await apiRequest('/api/gps/update', {
            method: 'POST',
            body: JSON.stringify(positionData),
        });
    } catch (error) {
        console.error('Failed to update GPS position:', error);
    }
}

function displayCurrentLocation(position) {
    const locationInfo = document.getElementById('location-info');
    locationInfo.innerHTML = `
        <div class="coordinate-row">
            <span>Latitude:</span>
            <span>${position.coords.latitude.toFixed(6)}</span>
        </div>
        <div class="coordinate-row">
            <span>Longitude:</span>
            <span>${position.coords.longitude.toFixed(6)}</span>
        </div>
        <div class="coordinate-row">
            <span>Accuracy:</span>
            <span>±${Math.round(position.coords.accuracy)}m</span>
        </div>
        <div class="coordinate-row">
            <span>Last Updated:</span>
            <span>${new Date(position.timestamp).toLocaleTimeString()}</span>
        </div>
    `;
}

// File upload
function showUploadPOD(shipmentId = null) {
    showScreen('upload-pod-screen');
    window.currentShipmentId = shipmentId;
}

function selectImage() {
    document.getElementById('file-input').click();
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('preview-img').src = e.target.result;
            document.getElementById('select-image').style.display = 'none';
            document.getElementById('image-preview').style.display = 'block';
            document.getElementById('upload-btn').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

async function uploadPOD() {
    const fileInput = document.getElementById('file-input');
    const file = fileInput.files[0];
    
    if (!file) {
        showNotification('Please select an image first', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('pod_image', file);
    if (window.currentShipmentId) {
        formData.append('shipment_id', window.currentShipmentId);
    }
    
    try {
        await fetch(`${API_BASE_URL}/api/uploads/pod`, {
            method: 'POST',
            headers: {
                ...(authToken && { Authorization: `Bearer ${authToken}` }),
            },
            body: formData,
        });
        
        showNotification('Proof of delivery uploaded successfully!', 'success');
        showScreen('dashboard-screen');
        
        // Reset form
        fileInput.value = '';
        document.getElementById('select-image').style.display = 'block';
        document.getElementById('image-preview').style.display = 'none';
        document.getElementById('upload-btn').style.display = 'none';
    } catch (error) {
        showNotification('Failed to upload proof of delivery', 'error');
    }
}

// Documents
async function loadDocuments() {
    try {
        const documents = await apiRequest('/api/documents');
        displayDocuments(documents);
    } catch (error) {
        console.error('Failed to load documents:', error);
        showNotification('Failed to load documents', 'error');
        document.getElementById('no-documents').style.display = 'block';
    }
}

function displayDocuments(documents) {
    const container = document.getElementById('documents-list');
    const noDocsDiv = document.getElementById('no-documents');
    
    if (documents.length === 0) {
        container.innerHTML = '';
        noDocsDiv.style.display = 'block';
        return;
    }
    
    noDocsDiv.style.display = 'none';
    
    const documentIcons = {
        'bill-of-lading': '📋',
        'commercial-invoice': '💰',
        'packing-list': '📦',
        'freight-invoice': '🚛',
        'delivery-order': '📝',
        'proof-of-delivery': '✅',
        'air-waybill': '✈️',
        'road-transport-cmr': '🛣️',
    };
    
    container.innerHTML = documents.map(doc => `
        <div class="document-card" onclick="downloadDocument(${doc.id})">
            <div class="document-icon">${documentIcons[doc.type] || '📄'}</div>
            <div class="document-info">
                <h4>${doc.title}</h4>
                <p>${doc.type.replace('-', ' ').toUpperCase()}</p>
                <small>Generated: ${new Date(doc.createdAt).toLocaleDateString()}</small>
            </div>
            <div class="document-action">
                <i class="fas fa-download"></i>
            </div>
        </div>
    `).join('');
}

async function downloadDocument(documentId) {
    try {
        const response = await apiRequest(`/api/documents/${documentId}/download`);
        const link = document.createElement('a');
        link.href = response.downloadUrl;
        link.download = '';
        link.click();
        
        showNotification('Document download started', 'success');
    } catch (error) {
        showNotification('Failed to download document', 'error');
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Check for existing session
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('user_data');
    
    if (storedToken && storedUser) {
        authToken = storedToken;
        currentUser = JSON.parse(storedUser);
        document.getElementById('driver-name').textContent = currentUser.firstName || 'Driver';
        showScreen('dashboard-screen');
        loadShipments();
        loadDocuments();
    }
    
    // Load documents when documents screen is shown
    const originalShowScreen = showScreen;
    showScreen = function(screenId) {
        originalShowScreen(screenId);
        if (screenId === 'documents-screen') {
            loadDocuments();
        }
    };
});
