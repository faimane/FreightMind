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

export default function UploadPOD() {
  const [selectedShipment, setSelectedShipment] = useState<number | null>(null);
  const [recipientName, setRecipientName] = useState('');
  const [recipientTitle, setRecipientTitle] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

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

  // Fetch active shipments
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

  // Upload POD mutation
  const uploadPODMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      return apiRequest('/api/documents/proof-of-delivery', {
        method: 'POST',
        body: formData,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Proof of delivery uploaded successfully!",
        variant: "success",
      });
      // Reset form
      setSelectedShipment(null);
      setRecipientName('');
      setRecipientTitle('');
      setDeliveryNotes('');
      setSelectedFile(null);
      setPreviewUrl(null);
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
        title: "Upload Failed",
        description: "Failed to upload proof of delivery. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: "File too large",
          description: "Please select an image smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  // Handle camera capture
  const handleCameraCapture = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment'; // Use rear camera on mobile
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        handleFileSelect({ target: { files: [file] } } as any);
      }
    };
    input.click();
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedShipment || !recipientName || !selectedFile) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields and select an image.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('shipmentId', selectedShipment.toString());
    formData.append('recipientName', recipientName);
    formData.append('recipientTitle', recipientTitle);
    formData.append('deliveryNotes', deliveryNotes);
    formData.append('image', selectedFile);

    uploadPODMutation.mutate(formData);
  };

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (authLoading || isLoading) {
    return (
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <LoadingSpinner size="lg" className="mt-8" />
        </div>
      </div>
    );
  }

  const activeShipments = shipments?.filter((s: Shipment) => 
    s.status !== 'delivered' && s.status !== 'cancelled'
  ) || [];

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Proof of Delivery</h1>
          <p className="text-gray-600">
            Capture and upload delivery confirmation photos and recipient information.
          </p>
        </div>

        {activeShipments.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No active shipments</h3>
              <p className="text-gray-600">
                You don't have any active shipments that require proof of delivery.
              </p>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Shipment Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Shipment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activeShipments.map((shipment: Shipment) => (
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
                          <span className="inline-block px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 mt-1">
                            {shipment.status.replace('_', ' ').toUpperCase()}
                          </span>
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
              </CardContent>
            </Card>

            {/* Recipient Information */}
            <Card>
              <CardHeader>
                <CardTitle>Recipient Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Recipient Name *"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Enter recipient's full name"
                    required
                  />
                  <Input
                    label="Recipient Title"
                    value={recipientTitle}
                    onChange={(e) => setRecipientTitle(e.target.value)}
                    placeholder="e.g., Manager, Supervisor"
                  />
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Delivery Notes
                  </label>
                  <textarea
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Any special notes about the delivery..."
                    rows={3}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Photo Upload */}
            <Card>
              <CardHeader>
                <CardTitle>Delivery Photo *</CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedFile ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
                    <div className="text-center">
                      <div className="text-6xl mb-4">📸</div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Take or Upload Photo
                      </h3>
                      <p className="text-gray-600 mb-6">
                        Capture proof of delivery using your device camera or upload an existing image.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button
                          type="button"
                          onClick={handleCameraCapture}
                          className="flex items-center space-x-2"
                        >
                          <span>📷</span>
                          <span>Take Photo</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('file-input')?.click()}
                          className="flex items-center space-x-2"
                        >
                          <span>📁</span>
                          <span>Choose File</span>
                        </Button>
                      </div>
                      <input
                        id="file-input"
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <p className="text-xs text-gray-500 mt-4">
                        Maximum file size: 10MB. Supported formats: JPG, PNG, GIF
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <img
                        src={previewUrl!}
                        alt="Delivery proof preview"
                        className="w-full max-w-md mx-auto rounded-lg shadow-md"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setPreviewUrl(null);
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">
                        Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)}MB)
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => document.getElementById('file-input')?.click()}
                        className="mt-2"
                      >
                        Change Photo
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedShipment(null);
                  setRecipientName('');
                  setRecipientTitle('');
                  setDeliveryNotes('');
                  setSelectedFile(null);
                  setPreviewUrl(null);
                }}
              >
                Clear Form
              </Button>
              <Button
                type="submit"
                loading={uploadPODMutation.isPending}
                disabled={!selectedShipment || !recipientName || !selectedFile}
                className="flex items-center space-x-2"
              >
                <span>📤</span>
                <span>Upload Proof of Delivery</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
