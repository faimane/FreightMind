import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { apiRequest } from '../lib/queryClient';
import { isUnauthorizedError } from '../lib/authUtils';

interface Shipment {
  id: number;
  shipmentId: string;
  origin: string;
  destination: string;
  status: string;
}

interface DocumentTemplate {
  name: string;
  endpoint: string;
  description: string;
  icon: string;
  fields: DocumentField[];
}

interface DocumentField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'textarea' | 'select';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

const documentTemplates: DocumentTemplate[] = [
  {
    name: 'Bill of Lading',
    endpoint: '/api/documents/bill-of-lading',
    description: 'Legal document for cargo transportation',
    icon: '📋',
    fields: [
      { name: 'shipperName', label: 'Shipper Name', type: 'text', required: true, placeholder: 'Company Name' },
      { name: 'shipperAddress', label: 'Shipper Address', type: 'textarea', required: true, placeholder: 'Full address' },
      { name: 'consigneeName', label: 'Consignee Name', type: 'text', required: true, placeholder: 'Recipient company' },
      { name: 'consigneeAddress', label: 'Consignee Address', type: 'textarea', required: true, placeholder: 'Delivery address' },
      { name: 'billOfLadingNumber', label: 'BOL Number', type: 'text', required: true, placeholder: 'BOL-2024-001' },
      { name: 'shipmentDate', label: 'Shipment Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
    ]
  },
  {
    name: 'Commercial Invoice',
    endpoint: '/api/documents/commercial-invoice',
    description: 'Invoice for commercial transactions',
    icon: '💰',
    fields: [
      { name: 'invoiceNumber', label: 'Invoice Number', type: 'text', required: true, placeholder: 'INV-2024-001' },
      { name: 'invoiceDate', label: 'Invoice Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
      { name: 'sellerName', label: 'Seller Name', type: 'text', required: true, placeholder: 'Your company' },
      { name: 'sellerAddress', label: 'Seller Address', type: 'textarea', required: true, placeholder: 'Your address' },
      { name: 'buyerName', label: 'Buyer Name', type: 'text', required: true, placeholder: 'Customer name' },
      { name: 'buyerAddress', label: 'Buyer Address', type: 'textarea', required: true, placeholder: 'Customer address' },
      { name: 'currency', label: 'Currency', type: 'select', required: true, options: ['USD', 'EUR', 'GBP', 'CAD'] },
      { name: 'totalAmount', label: 'Total Amount', type: 'number', required: true, placeholder: '1000.00' },
    ]
  },
  {
    name: 'Packing List',
    endpoint: '/api/documents/packing-list',
    description: 'Detailed list of shipped items',
    icon: '📦',
    fields: [
      { name: 'packingListNumber', label: 'Packing List Number', type: 'text', required: true, placeholder: 'PL-2024-001' },
      { name: 'date', label: 'Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
      { name: 'shipperName', label: 'Shipper Name', type: 'text', required: true, placeholder: 'Company Name' },
      { name: 'shipperAddress', label: 'Shipper Address', type: 'textarea', required: true, placeholder: 'Full address' },
      { name: 'consigneeName', label: 'Consignee Name', type: 'text', required: true, placeholder: 'Recipient company' },
      { name: 'consigneeAddress', label: 'Consignee Address', type: 'textarea', required: true, placeholder: 'Delivery address' },
      { name: 'totalPackages', label: 'Total Packages', type: 'number', required: true, placeholder: '10' },
      { name: 'totalWeight', label: 'Total Weight (kg)', type: 'number', required: true, placeholder: '1000' },
    ]
  },
  {
    name: 'Freight Invoice',
    endpoint: '/api/documents/freight-invoice',
    description: 'Invoice for freight services',
    icon: '🚛',
    fields: [
      { name: 'invoiceNumber', label: 'Invoice Number', type: 'text', required: true, placeholder: 'FI-2024-001' },
      { name: 'invoiceDate', label: 'Invoice Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
      { name: 'carrierName', label: 'Carrier Name', type: 'text', required: true, placeholder: 'FreightMind Logistics' },
      { name: 'carrierAddress', label: 'Carrier Address', type: 'textarea', required: true, placeholder: 'Carrier address' },
      { name: 'shipperName', label: 'Shipper Name', type: 'text', required: true, placeholder: 'Customer name' },
      { name: 'shipperAddress', label: 'Shipper Address', type: 'textarea', required: true, placeholder: 'Customer address' },
      { name: 'origin', label: 'Origin', type: 'text', required: true, placeholder: 'Pickup location' },
      { name: 'destination', label: 'Destination', type: 'text', required: true, placeholder: 'Delivery location' },
      { name: 'shipmentDate', label: 'Shipment Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
      { name: 'currency', label: 'Currency', type: 'select', required: true, options: ['USD', 'EUR', 'GBP', 'CAD'] },
      { name: 'subtotal', label: 'Subtotal', type: 'number', required: true, placeholder: '1000.00' },
      { name: 'totalAmount', label: 'Total Amount', type: 'number', required: true, placeholder: '1100.00' },
    ]
  },
  {
    name: 'Delivery Order',
    endpoint: '/api/documents/delivery-order',
    description: 'Order for delivery authorization',
    icon: '📝',
    fields: [
      { name: 'deliveryOrderNumber', label: 'Delivery Order Number', type: 'text', required: true, placeholder: 'DO-2024-001' },
      { name: 'date', label: 'Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
      { name: 'carrierName', label: 'Carrier Name', type: 'text', required: true, placeholder: 'FreightMind Logistics' },
      { name: 'driverName', label: 'Driver Name', type: 'text', required: true, placeholder: 'John Doe' },
      { name: 'vehicleNumber', label: 'Vehicle Number', type: 'text', required: true, placeholder: 'ABC-123' },
      { name: 'shipperName', label: 'Shipper Name', type: 'text', required: true, placeholder: 'Shipper company' },
      { name: 'shipperAddress', label: 'Shipper Address', type: 'textarea', required: true, placeholder: 'Shipper address' },
      { name: 'consigneeName', label: 'Consignee Name', type: 'text', required: true, placeholder: 'Recipient company' },
      { name: 'consigneeAddress', label: 'Consignee Address', type: 'textarea', required: true, placeholder: 'Recipient address' },
      { name: 'deliveryAddress', label: 'Delivery Address', type: 'textarea', required: true, placeholder: 'Delivery location' },
      { name: 'deliveryDate', label: 'Scheduled Delivery', type: 'text', required: true, placeholder: 'YYYY-MM-DD HH:MM' },
    ]
  },
  {
    name: 'Air Waybill',
    endpoint: '/api/documents/air-waybill',
    description: 'Document for air freight',
    icon: '✈️',
    fields: [
      { name: 'awbNumber', label: 'AWB Number', type: 'text', required: true, placeholder: 'AWB-2024-001' },
      { name: 'date', label: 'Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
      { name: 'airlineName', label: 'Airline Name', type: 'text', required: true, placeholder: 'Air Freight Co.' },
      { name: 'flightNumber', label: 'Flight Number', type: 'text', required: true, placeholder: 'AF123' },
      { name: 'shipperName', label: 'Shipper Name', type: 'text', required: true, placeholder: 'Shipper company' },
      { name: 'shipperAddress', label: 'Shipper Address', type: 'textarea', required: true, placeholder: 'Shipper address' },
      { name: 'consigneeName', label: 'Consignee Name', type: 'text', required: true, placeholder: 'Recipient company' },
      { name: 'consigneeAddress', label: 'Consignee Address', type: 'textarea', required: true, placeholder: 'Recipient address' },
      { name: 'originAirport', label: 'Origin Airport', type: 'text', required: true, placeholder: 'JFK' },
      { name: 'destinationAirport', label: 'Destination Airport', type: 'text', required: true, placeholder: 'LAX' },
      { name: 'currency', label: 'Currency', type: 'select', required: true, options: ['USD', 'EUR', 'GBP', 'CAD'] },
    ]
  },
  {
    name: 'CMR Transport',
    endpoint: '/api/documents/road-transport-cmr',
    description: 'CMR convention road transport document',
    icon: '🛣️',
    fields: [
      { name: 'cmrNumber', label: 'CMR Number', type: 'text', required: true, placeholder: 'CMR-2024-001' },
      { name: 'date', label: 'Date', type: 'text', required: true, placeholder: 'YYYY-MM-DD' },
      { name: 'carrierName', label: 'Carrier Name', type: 'text', required: true, placeholder: 'FreightMind Logistics' },
      { name: 'carrierAddress', label: 'Carrier Address', type: 'textarea', required: true, placeholder: 'Carrier address' },
      { name: 'driverName', label: 'Driver Name', type: 'text', required: true, placeholder: 'John Doe' },
      { name: 'vehicleRegistration', label: 'Vehicle Registration', type: 'text', required: true, placeholder: 'ABC-123' },
      { name: 'shipperName', label: 'Shipper Name', type: 'text', required: true, placeholder: 'Shipper company' },
      { name: 'shipperAddress', label: 'Shipper Address', type: 'textarea', required: true, placeholder: 'Shipper address' },
      { name: 'consigneeName', label: 'Consignee Name', type: 'text', required: true, placeholder: 'Recipient company' },
      { name: 'consigneeAddress', label: 'Consignee Address', type: 'textarea', required: true, placeholder: 'Recipient address' },
      { name: 'placeOfDelivery', label: 'Place of Delivery', type: 'text', required: true, placeholder: 'Delivery location' },
    ]
  }
];

export default function Documents() {
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);
  const [selectedShipment, setSelectedShipment] = useState<number | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});

  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  // Fetch shipments
  const { data: shipments, isLoading } = useQuery({
    queryKey: ['/api/shipments'],
    queryFn: () => apiRequest('/api/shipments'),
    enabled: isAuthenticated,
    retry: (failureCount, error) => {
      if (isUnauthorizedError(error as Error)) {
        return false;
      }
      return failureCount < 3;
    },
  });

  // Generate document mutation
  const generateDocumentMutation = useMutation({
    mutationFn: async ({ endpoint, data }: { endpoint: string; data: any }) => {
      return apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: (response) => {
      toast({
        title: "Document Generated",
        description: "Your document has been generated successfully!",
        variant: "success",
      });
      
      // Download the document
      if (response.downloadUrl) {
        window.open(response.downloadUrl, '_blank');
      }
      
      // Reset form
      setSelectedTemplate(null);
      setSelectedShipment(null);
      setFormData({});
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Generation Failed",
        description: "Failed to generate document. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (fieldName: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTemplate || !selectedShipment) {
      toast({
        title: "Missing Information",
        description: "Please select a shipment and fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // Validate required fields
    const missingFields = selectedTemplate.fields
      .filter(field => field.required && !formData[field.name])
      .map(field => field.label);

    if (missingFields.length > 0) {
      toast({
        title: "Missing Required Fields",
        description: `Please fill in: ${missingFields.join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    const requestData = {
      shipmentId: selectedShipment,
      ...formData
    };

    generateDocumentMutation.mutate({
      endpoint: selectedTemplate.endpoint,
      data: requestData
    });
  };

  if (authLoading || isLoading) {
    return (
      <div className="p-6">
        <div className="max-w-6xl mx-auto">
          <LoadingSpinner size="lg" className="mt-8" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Document Generation</h1>
          <p className="text-gray-600">
            Generate professional shipping and logistics documents for your shipments.
          </p>
        </div>

        {!selectedTemplate ? (
          /* Document Template Selection */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documentTemplates.map((template) => (
              <Card
                key={template.name}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedTemplate(template)}
              >
                <CardContent className="p-6 text-center">
                  <div className="text-4xl mb-3">{template.icon}</div>
                  <h3 className="font-semibold text-gray-900 mb-2">{template.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                  <Button className="w-full">Generate Document</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* Document Generation Form */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedTemplate(null);
                    setSelectedShipment(null);
                    setFormData({});
                  }}
                >
                  ← Back
                </Button>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{selectedTemplate.icon}</span>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedTemplate.name}</h2>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Shipment Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>Select Shipment</CardTitle>
                </CardHeader>
                <CardContent>
                  {!shipments || shipments.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-2">📦</div>
                      <p className="text-gray-600">No shipments available</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {shipments.map((shipment: Shipment) => (
                        <label
                          key={shipment.id}
                          className={`
                            flex items-center p-4 border rounded-lg cursor-pointer transition-colors
                            ${selectedShipment === shipment.id 
                              ? 'border-blue-500 bg-blue-50' 
                              : 'border-gray-200 hover:border-gray-300'
                            }
                          `}
                        >
                          <input
                            type="radio"
                            name="shipment"
                            value={shipment.id}
                            checked={selectedShipment === shipment.id}
                            onChange={() => setSelectedShipment(shipment.id)}
                            className="sr-only"
                          />
                          <div className="flex items-center space-x-3 flex-1">
                            <span className="text-2xl">🚛</span>
                            <div>
                              <p className="font-medium">Shipment #{shipment.shipmentId}</p>
                              <p className="text-sm text-gray-600">
                                {shipment.origin} → {shipment.destination}
                              </p>
                            </div>
                          </div>
                          <div className={`
                            w-5 h-5 rounded-full border-2 flex items-center justify-center
                            ${selectedShipment === shipment.id 
                              ? 'border-blue-500 bg-blue-500' 
                              : 'border-gray-300'
                            }
                          `}>
                            {selectedShipment === shipment.id && (
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Document Fields */}
              <Card>
                <CardHeader>
                  <CardTitle>Document Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedTemplate.fields.map((field) => (
                      <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                        {field.type === 'textarea' ? (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              {field.label} {field.required && '*'}
                            </label>
                            <textarea
                              value={formData[field.name] || ''}
                              onChange={(e) => handleInputChange(field.name, e.target.value)}
                              placeholder={field.placeholder}
                              required={field.required}
                              rows={3}
                              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                          </div>
                        ) : field.type === 'select' ? (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              {field.label} {field.required && '*'}
                            </label>
                            <select
                              value={formData[field.name] || ''}
                              onChange={(e) => handleInputChange(field.name, e.target.value)}
                              required={field.required}
                              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            >
                              <option value="">Select {field.label}</option>
                              {field.options?.map((option) => (
                                <option key={option} value={option}>{option}</option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <Input
                            label={`${field.label} ${field.required ? '*' : ''}`}
                            type={field.type}
                            value={formData[field.name] || ''}
                            onChange={(e) => handleInputChange(field.name, e.target.value)}
                            placeholder={field.placeholder}
                            required={field.required}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedTemplate(null);
                    setSelectedShipment(null);
                    setFormData({});
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={generateDocumentMutation.isPending}
                  disabled={!selectedShipment}
                  className="flex items-center space-x-2"
                >
                  <span>{selectedTemplate.icon}</span>
                  <span>Generate {selectedTemplate.name}</span>
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
