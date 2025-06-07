import * as React from 'react';
import * as ReactDOM from 'react-dom/client';

// Simple FreightMind Dashboard Component
const FreightMindApp = () => {
  const [stats] = React.useState({
    activeShipments: 156,
    delayed: 12,
    totalDeliveries: 1234
  });

  const [shipments] = React.useState([
    { id: 1, reference: 'FM-2024-001', status: 'In Transit', origin: 'New York', destination: 'Los Angeles' },
    { id: 2, reference: 'FM-2024-002', status: 'Delivered', origin: 'Chicago', destination: 'Miami' },
    { id: 3, reference: 'FM-2024-003', status: 'Pending', origin: 'Seattle', destination: 'Denver' },
    { id: 4, reference: 'FM-2024-004', status: 'In Transit', origin: 'Boston', destination: 'Phoenix' }
  ]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Delivered':
        return { backgroundColor: '#dcfce7', color: '#166534' };
      case 'In Transit':
        return { backgroundColor: '#dbeafe', color: '#1e40af' };
      default:
        return { backgroundColor: '#fef3c7', color: '#92400e' };
    }
  };

  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'system-ui, -apple-system, sans-serif',
      backgroundColor: '#f8fafc',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        marginBottom: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{
          color: '#1e40af',
          fontSize: '2.5rem',
          fontWeight: 'bold',
          margin: '0 0 8px 0'
        }}>
          FreightMind Logistics Platform
        </h1>
        <p style={{
          color: '#6b7280',
          fontSize: '1.1rem',
          margin: '0'
        }}>
          Advanced Shipping & Logistics Management System
        </p>
      </div>

      {/* Statistics Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '24px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#059669', marginBottom: '8px' }}>
            {stats.activeShipments}
          </div>
          <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
            Active Shipments
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#dc2626', marginBottom: '8px' }}>
            {stats.delayed}
          </div>
          <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
            Delayed Shipments
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '8px' }}>
            {stats.totalDeliveries.toLocaleString()}
          </div>
          <div style={{ color: '#6b7280', fontSize: '1rem', fontWeight: '500' }}>
            Total Deliveries
          </div>
        </div>
      </div>

      {/* Shipments Table */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '600',
            color: '#1f2937',
            margin: '0'
          }}>
            Recent Shipments
          </h2>
          <button style={{
            backgroundColor: '#2563eb',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '6px',
            border: 'none',
            fontSize: '0.9rem',
            fontWeight: '500',
            cursor: 'pointer'
          }}>
            View All
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse'
          }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                  Reference
                </th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                  Status
                </th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                  Origin
                </th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                  Destination
                </th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#374151' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((shipment, index) => (
                <tr key={shipment.id} style={{ 
                  borderBottom: index < shipments.length - 1 ? '1px solid #e5e7eb' : 'none' 
                }}>
                  <td style={{ padding: '16px', fontWeight: '500', color: '#1f2937' }}>
                    {shipment.reference}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: '500',
                      ...getStatusStyle(shipment.status)
                    }}>
                      {shipment.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#6b7280' }}>
                    {shipment.origin}
                  </td>
                  <td style={{ padding: '16px', color: '#6b7280' }}>
                    {shipment.destination}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <button style={{
                      backgroundColor: '#f3f4f6',
                      color: '#374151',
                      padding: '6px 12px',
                      borderRadius: '4px',
                      border: 'none',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}>
                      Track
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{
        marginTop: '24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px'
      }}>
        <button style={{
          backgroundColor: '#059669',
          color: 'white',
          padding: '16px',
          borderRadius: '8px',
          border: 'none',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: 'pointer',
          textAlign: 'center'
        }}>
          Create New Shipment
        </button>
        <button style={{
          backgroundColor: '#2563eb',
          color: 'white',
          padding: '16px',
          borderRadius: '8px',
          border: 'none',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: 'pointer',
          textAlign: 'center'
        }}>
          View Analytics
        </button>
        <button style={{
          backgroundColor: '#7c3aed',
          color: 'white',
          padding: '16px',
          borderRadius: '8px',
          border: 'none',
          fontSize: '1rem',
          fontWeight: '500',
          cursor: 'pointer',
          textAlign: 'center'
        }}>
          Manage Fleet
        </button>
      </div>
    </div>
  );
};

// Initialize the application
const container = document.getElementById('root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(<FreightMindApp />);
}