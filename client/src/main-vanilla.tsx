// Pure JavaScript FreightMind Dashboard - No React plugin dependencies
const FreightMindDashboard = {
  stats: {
    activeShipments: 156,
    delayed: 12,
    totalDeliveries: 1234
  },

  shipments: [
    { id: 1, reference: 'FM-2024-001', status: 'In Transit', origin: 'New York', destination: 'Los Angeles' },
    { id: 2, reference: 'FM-2024-002', status: 'Delivered', origin: 'Chicago', destination: 'Miami' },
    { id: 3, reference: 'FM-2024-003', status: 'Pending', origin: 'Seattle', destination: 'Denver' },
    { id: 4, reference: 'FM-2024-004', status: 'In Transit', origin: 'Boston', destination: 'Phoenix' },
    { id: 5, reference: 'FM-2024-005', status: 'Delivered', origin: 'San Francisco', destination: 'Austin' }
  ],

  getStatusStyle(status: string) {
    const styles = {
      'Delivered': 'background: #dcfce7; color: #166534;',
      'In Transit': 'background: #dbeafe; color: #1e40af;',
      'Pending': 'background: #fef3c7; color: #92400e;'
    };
    return styles[status as keyof typeof styles] || styles.Pending;
  },

  render() {
    const app = document.getElementById('root');
    if (!app) return;

    app.innerHTML = `
      <div style="padding: 20px; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; min-height: 100vh;">
        <!-- Header -->
        <div style="background: white; padding: 24px; border-radius: 12px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <h1 style="color: #1e40af; font-size: 2.5rem; font-weight: bold; margin: 0 0 8px 0;">
            FreightMind Logistics Platform
          </h1>
          <p style="color: #6b7280; font-size: 1.1rem; margin: 0;">
            Advanced Shipping & Logistics Management System
          </p>
        </div>

        <!-- Statistics -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 24px;">
          <div style="background: white; padding: 24px; border-radius: 12px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="font-size: 2.5rem; font-weight: bold; color: #059669; margin-bottom: 8px;">
              ${this.stats.activeShipments}
            </div>
            <div style="color: #6b7280; font-size: 1rem; font-weight: 500;">
              Active Shipments
            </div>
          </div>
          <div style="background: white; padding: 24px; border-radius: 12px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="font-size: 2.5rem; font-weight: bold; color: #dc2626; margin-bottom: 8px;">
              ${this.stats.delayed}
            </div>
            <div style="color: #6b7280; font-size: 1rem; font-weight: 500;">
              Delayed Shipments
            </div>
          </div>
          <div style="background: white; padding: 24px; border-radius: 12px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <div style="font-size: 2.5rem; font-weight: bold; color: #2563eb; margin-bottom: 8px;">
              ${this.stats.totalDeliveries.toLocaleString()}
            </div>
            <div style="color: #6b7280; font-size: 1rem; font-weight: 500;">
              Total Deliveries
            </div>
          </div>
        </div>

        <!-- Navigation Menu -->
        <div style="background: white; padding: 16px; border-radius: 12px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <div style="display: flex; gap: 16px; flex-wrap: wrap;">
            <button onclick="FreightMindDashboard.showPage('dashboard')" 
                    style="background: #2563eb; color: white; padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer; font-weight: 500;">
              Dashboard
            </button>
            <button onclick="FreightMindDashboard.showPage('shipments')" 
                    style="background: #059669; color: white; padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer; font-weight: 500;">
              Shipments
            </button>
            <button onclick="FreightMindDashboard.showPage('analytics')" 
                    style="background: #7c3aed; color: white; padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer; font-weight: 500;">
              Analytics
            </button>
            <button onclick="FreightMindDashboard.showPage('fleet')" 
                    style="background: #dc2626; color: white; padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer; font-weight: 500;">
              Fleet Management
            </button>
            <button onclick="FreightMindDashboard.showPage('customers')" 
                    style="background: #ea580c; color: white; padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer; font-weight: 500;">
              Customers
            </button>
          </div>
        </div>

        <!-- Main Content Area -->
        <div id="main-content">
          ${this.renderDashboardContent()}
        </div>
      </div>
    `;
  },

  renderDashboardContent() {
    return `
      <!-- Shipments Table -->
      <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <h2 style="font-size: 1.5rem; font-weight: 600; color: #1f2937; margin: 0;">
            Recent Shipments
          </h2>
          <button onclick="FreightMindDashboard.createNewShipment()" 
                  style="background: #2563eb; color: white; padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer; font-weight: 500;">
            Create New Shipment
          </button>
        </div>

        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="border-bottom: 2px solid #e5e7eb;">
                <th style="padding: 12px 16px; text-align: left; font-weight: 600; color: #374151;">Reference</th>
                <th style="padding: 12px 16px; text-align: left; font-weight: 600; color: #374151;">Status</th>
                <th style="padding: 12px 16px; text-align: left; font-weight: 600; color: #374151;">Origin</th>
                <th style="padding: 12px 16px; text-align: left; font-weight: 600; color: #374151;">Destination</th>
                <th style="padding: 12px 16px; text-align: left; font-weight: 600; color: #374151;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${this.shipments.map((shipment, index) => `
                <tr style="border-bottom: ${index < this.shipments.length - 1 ? '1px solid #e5e7eb' : 'none'};">
                  <td style="padding: 16px; font-weight: 500; color: #1f2937;">${shipment.reference}</td>
                  <td style="padding: 16px;">
                    <span style="padding: 6px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 500; ${this.getStatusStyle(shipment.status)}">
                      ${shipment.status}
                    </span>
                  </td>
                  <td style="padding: 16px; color: #6b7280;">${shipment.origin}</td>
                  <td style="padding: 16px; color: #6b7280;">${shipment.destination}</td>
                  <td style="padding: 16px;">
                    <button onclick="FreightMindDashboard.trackShipment('${shipment.reference}')" 
                            style="background: #f3f4f6; color: #374151; padding: 6px 12px; border-radius: 4px; border: none; cursor: pointer; font-size: 0.8rem; margin-right: 8px;">
                      Track
                    </button>
                    <button onclick="FreightMindDashboard.editShipment('${shipment.reference}')" 
                            style="background: #dbeafe; color: #1e40af; padding: 6px 12px; border-radius: 4px; border: none; cursor: pointer; font-size: 0.8rem;">
                      Edit
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Quick Actions -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
        <button onclick="FreightMindDashboard.showAnalytics()" 
                style="background: #059669; color: white; padding: 16px; border-radius: 8px; border: none; cursor: pointer; font-size: 1rem; font-weight: 500;">
          📊 View Analytics
        </button>
        <button onclick="FreightMindDashboard.manageFleet()" 
                style="background: #2563eb; color: white; padding: 16px; border-radius: 8px; border: none; cursor: pointer; font-size: 1rem; font-weight: 500;">
          🚛 Manage Fleet
        </button>
        <button onclick="FreightMindDashboard.viewReports()" 
                style="background: #7c3aed; color: white; padding: 16px; border-radius: 8px; border: none; cursor: pointer; font-size: 1rem; font-weight: 500;">
          📈 Generate Reports
        </button>
        <button onclick="FreightMindDashboard.settings()" 
                style="background: #dc2626; color: white; padding: 16px; border-radius: 8px; border: none; cursor: pointer; font-size: 1rem; font-weight: 500;">
          ⚙️ Settings
        </button>
      </div>
    `;
  },

  // Interactive functions
  showPage(page: string) {
    const content = document.getElementById('main-content');
    if (!content) return;

    switch (page) {
      case 'shipments':
        content.innerHTML = this.renderShipmentsPage();
        break;
      case 'analytics':
        content.innerHTML = this.renderAnalyticsPage();
        break;
      case 'fleet':
        content.innerHTML = this.renderFleetPage();
        break;
      case 'customers':
        content.innerHTML = this.renderCustomersPage();
        break;
      default:
        content.innerHTML = this.renderDashboardContent();
    }
  },

  renderShipmentsPage() {
    return `
      <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <h2 style="font-size: 1.8rem; font-weight: 600; color: #1f2937; margin-bottom: 16px;">
          Shipment Management
        </h2>
        <p style="color: #6b7280; margin-bottom: 24px;">
          Manage all your shipments from creation to delivery
        </p>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px;">
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <h3 style="color: #1f2937; margin-bottom: 12px;">Create Shipment</h3>
            <p style="color: #6b7280; font-size: 0.9rem;">Start a new shipment with automated route optimization</p>
          </div>
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <h3 style="color: #1f2937; margin-bottom: 12px;">Track Shipments</h3>
            <p style="color: #6b7280; font-size: 0.9rem;">Real-time tracking with GPS and delivery updates</p>
          </div>
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
            <h3 style="color: #1f2937; margin-bottom: 12px;">Delivery Confirmation</h3>
            <p style="color: #6b7280; font-size: 0.9rem;">Digital signatures and photo confirmations</p>
          </div>
        </div>
      </div>
    `;
  },

  renderAnalyticsPage() {
    return `
      <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <h2 style="font-size: 1.8rem; font-weight: 600; color: #1f2937; margin-bottom: 16px;">
          Analytics & Insights
        </h2>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 24px;">
          <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 20px; border-radius: 8px;">
            <h3>Delivery Performance</h3>
            <div style="font-size: 2rem; font-weight: bold;">94.2%</div>
            <p style="opacity: 0.9;">On-time delivery rate</p>
          </div>
          <div style="background: linear-gradient(135deg, #10b981, #047857); color: white; padding: 20px; border-radius: 8px;">
            <h3>Cost Efficiency</h3>
            <div style="font-size: 2rem; font-weight: bold;">$2.34</div>
            <p style="opacity: 0.9;">Cost per mile</p>
          </div>
          <div style="background: linear-gradient(135deg, #f59e0b, #d97706); color: white; padding: 20px; border-radius: 8px;">
            <h3>Customer Satisfaction</h3>
            <div style="font-size: 2rem; font-weight: bold;">4.8/5</div>
            <p style="opacity: 0.9;">Average rating</p>
          </div>
        </div>
      </div>
    `;
  },

  renderFleetPage() {
    return `
      <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <h2 style="font-size: 1.8rem; font-weight: 600; color: #1f2937; margin-bottom: 16px;">
          Fleet Management
        </h2>
        <p style="color: #6b7280; margin-bottom: 24px;">
          Monitor and manage your entire vehicle fleet
        </p>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
          <div style="background: #fef3c7; padding: 16px; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <h4 style="color: #92400e; margin-bottom: 8px;">Truck #001</h4>
            <p style="color: #78350f; font-size: 0.9rem;">Status: In Transit</p>
            <p style="color: #78350f; font-size: 0.9rem;">Location: Phoenix, AZ</p>
          </div>
          <div style="background: #dcfce7; padding: 16px; border-radius: 8px; border-left: 4px solid #10b981;">
            <h4 style="color: #065f46; margin-bottom: 8px;">Truck #002</h4>
            <p style="color: #047857; font-size: 0.9rem;">Status: Available</p>
            <p style="color: #047857; font-size: 0.9rem;">Location: Denver, CO</p>
          </div>
          <div style="background: #fee2e2; padding: 16px; border-radius: 8px; border-left: 4px solid #dc2626;">
            <h4 style="color: #991b1b; margin-bottom: 8px;">Truck #003</h4>
            <p style="color: #7f1d1d; font-size: 0.9rem;">Status: Maintenance</p>
            <p style="color: #7f1d1d; font-size: 0.9rem;">Location: Chicago, IL</p>
          </div>
        </div>
      </div>
    `;
  },

  renderCustomersPage() {
    return `
      <div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <h2 style="font-size: 1.8rem; font-weight: 600; color: #1f2937; margin-bottom: 16px;">
          Customer Management
        </h2>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h3 style="color: #1f2937; margin-bottom: 12px;">Active Customers: 142</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
            <div style="background: white; padding: 16px; border-radius: 6px; border: 1px solid #e2e8f0;">
              <h4 style="color: #1f2937;">TechCorp Industries</h4>
              <p style="color: #6b7280; font-size: 0.9rem;">15 active shipments</p>
            </div>
            <div style="background: white; padding: 16px; border-radius: 6px; border: 1px solid #e2e8f0;">
              <h4 style="color: #1f2937;">Global Manufacturing</h4>
              <p style="color: #6b7280; font-size: 0.9rem;">8 active shipments</p>
            </div>
            <div style="background: white; padding: 16px; border-radius: 6px; border: 1px solid #e2e8f0;">
              <h4 style="color: #1f2937;">Retail Solutions LLC</h4>
              <p style="color: #6b7280; font-size: 0.9rem;">23 active shipments</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // Action handlers
  createNewShipment() {
    alert('Create New Shipment - This would open the shipment creation form');
  },

  trackShipment(reference: string) {
    alert(`Tracking shipment: ${reference} - This would show real-time tracking information`);
  },

  editShipment(reference: string) {
    alert(`Editing shipment: ${reference} - This would open the shipment editor`);
  },

  showAnalytics() {
    this.showPage('analytics');
  },

  manageFleet() {
    this.showPage('fleet');
  },

  viewReports() {
    alert('View Reports - This would generate and display comprehensive logistics reports');
  },

  settings() {
    alert('Settings - This would open the application settings panel');
  }
};

// Initialize the dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  FreightMindDashboard.render();
});

// Make it globally available for onclick handlers
(window as any).FreightMindDashboard = FreightMindDashboard;