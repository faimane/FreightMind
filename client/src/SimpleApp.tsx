import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function Dashboard() {
  const [shipments, setShipments] = React.useState([
    { id: 1, reference: 'FM-2024-001', status: 'In Transit', origin: 'New York', destination: 'Los Angeles' },
    { id: 2, reference: 'FM-2024-002', status: 'Delivered', origin: 'Chicago', destination: 'Miami' },
    { id: 3, reference: 'FM-2024-003', status: 'Pending', origin: 'Seattle', destination: 'Denver' }
  ]);

  return React.createElement('div', {
    style: {
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      maxWidth: '1200px',
      margin: '0 auto',
      backgroundColor: '#f8fafc'
    }
  }, [
    React.createElement('header', {
      key: 'header',
      style: {
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }
    }, [
      React.createElement('h1', {
        key: 'title',
        style: {
          color: '#1e40af',
          fontSize: '2.5rem',
          fontWeight: 'bold',
          margin: '0 0 10px 0'
        }
      }, 'FreightMind Logistics Platform'),
      React.createElement('p', {
        key: 'subtitle',
        style: {
          color: '#6b7280',
          fontSize: '1.1rem',
          margin: '0'
        }
      }, 'Advanced Shipping & Logistics Management')
    ]),

    React.createElement('div', {
      key: 'stats',
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '20px'
      }
    }, [
      React.createElement('div', {
        key: 'stat-1',
        style: {
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }
      }, [
        React.createElement('div', {
          key: 'value',
          style: { fontSize: '2rem', fontWeight: 'bold', color: '#059669' }
        }, '156'),
        React.createElement('div', {
          key: 'label',
          style: { color: '#6b7280', fontSize: '0.9rem' }
        }, 'Active Shipments')
      ]),
      React.createElement('div', {
        key: 'stat-2',
        style: {
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }
      }, [
        React.createElement('div', {
          key: 'value',
          style: { fontSize: '2rem', fontWeight: 'bold', color: '#dc2626' }
        }, '12'),
        React.createElement('div', {
          key: 'label',
          style: { color: '#6b7280', fontSize: '0.9rem' }
        }, 'Delayed')
      ]),
      React.createElement('div', {
        key: 'stat-3',
        style: {
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          textAlign: 'center',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }
      }, [
        React.createElement('div', {
          key: 'value',
          style: { fontSize: '2rem', fontWeight: 'bold', color: '#2563eb' }
        }, '1,234'),
        React.createElement('div', {
          key: 'label',
          style: { color: '#6b7280', fontSize: '0.9rem' }
        }, 'Total Deliveries')
      ])
    ]),

    React.createElement('div', {
      key: 'shipments-table',
      style: {
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }
    }, [
      React.createElement('h2', {
        key: 'table-title',
        style: {
          fontSize: '1.5rem',
          fontWeight: '600',
          marginBottom: '16px',
          color: '#1f2937'
        }
      }, 'Recent Shipments'),
      React.createElement('div', {
        key: 'table-container',
        style: { overflowX: 'auto' }
      }, 
        React.createElement('table', {
          style: {
            width: '100%',
            borderCollapse: 'collapse'
          }
        }, [
          React.createElement('thead', { key: 'thead' },
            React.createElement('tr', { style: { borderBottom: '2px solid #e5e7eb' } }, [
              React.createElement('th', { key: 'th-1', style: { padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151' } }, 'Reference'),
              React.createElement('th', { key: 'th-2', style: { padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151' } }, 'Status'),
              React.createElement('th', { key: 'th-3', style: { padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151' } }, 'Origin'),
              React.createElement('th', { key: 'th-4', style: { padding: '12px', textAlign: 'left', fontWeight: '600', color: '#374151' } }, 'Destination')
            ])
          ),
          React.createElement('tbody', { key: 'tbody' },
            shipments.map(shipment => 
              React.createElement('tr', {
                key: shipment.id,
                style: { borderBottom: '1px solid #e5e7eb' }
              }, [
                React.createElement('td', { key: 'ref', style: { padding: '12px', fontWeight: '500' } }, shipment.reference),
                React.createElement('td', { key: 'status', style: { padding: '12px' } }, 
                  React.createElement('span', {
                    style: {
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: '500',
                      backgroundColor: shipment.status === 'Delivered' ? '#dcfce7' : 
                                      shipment.status === 'In Transit' ? '#dbeafe' : '#fef3c7',
                      color: shipment.status === 'Delivered' ? '#166534' : 
                             shipment.status === 'In Transit' ? '#1e40af' : '#92400e'
                    }
                  }, shipment.status)
                ),
                React.createElement('td', { key: 'origin', style: { padding: '12px', color: '#6b7280' } }, shipment.origin),
                React.createElement('td', { key: 'dest', style: { padding: '12px', color: '#6b7280' } }, shipment.destination)
              ])
            )
          )
        ])
      )
    ])
  ]);
}

function SimpleApp() {
  return React.createElement(QueryClientProvider, {
    client: queryClient
  }, React.createElement(Dashboard));
}

export default SimpleApp;