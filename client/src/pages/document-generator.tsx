import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { FileText, Download, Eye, Truck, Plane, Ship, Car } from 'lucide-react';

interface DocumentType {
  type: string;
  name: string;
  description: string;
}

interface Shipment {
  id: number;
  trackingNumber: string;
  origin: string;
  destination: string;
  shipmentType: string;
  status: string;
  weight?: number;
  value?: number;
}

export default function DocumentGenerator() {
  const [selectedShipment, setSelectedShipment] = useState<number | null>(null);
  const [selectedDocType, setSelectedDocType] = useState<string>('');
  const [language, setLanguage] = useState('en');
  const [customData, setCustomData] = useState({
    shipper: { name: '', address: '', phone: '', email: '' },
    consignee: { name: '', address: '', phone: '', email: '' },
    terms: { paymentTerms: '', freightTerms: '', specialInstructions: '' }
  });

  const { toast } = useToast();

  // Fetch shipments
  const { data: shipments = [], isLoading: shipmentsLoading } = useQuery({
    queryKey: ['/api/shipments'],
    select: (data: any) => data.shipments || []
  });

  // Fetch available document types for selected shipment
  const { data: documentTypes = [], isLoading: docTypesLoading } = useQuery({
    queryKey: ['/api/documents/types', selectedShipment],
    queryFn: async () => {
      if (!selectedShipment) return { availableDocuments: [] };
      const response = await apiRequest('GET', `/api/documents/types/${selectedShipment}`);
      const result = await response.json();
      console.log('Document types response:', result);
      return result;
    },
    enabled: !!selectedShipment,
    select: (data: any) => {
      console.log('Selecting from data:', data);
      return data?.availableDocuments || [];
    }
  });

  // Preview document data
  const previewMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/documents/preview', data);
      return response.json();
    },
    onSuccess: (data) => {
      console.log('Document preview:', data);
      toast({
        title: 'Document Preview Ready',
        description: 'Document data has been prepared successfully.'
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Preview Error',
        description: error.message || 'Failed to preview document',
        variant: 'destructive'
      });
    }
  });

  // Generate and download document
  const generateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/documents/generate', data);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to generate document');
      }
      
      // Get the PDF blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.documentType}_${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return blob;
    },
    onSuccess: () => {
      toast({
        title: 'Document Generated',
        description: 'Your PDF document has been downloaded successfully!'
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Generation Error',
        description: error.message || 'Failed to generate document',
        variant: 'destructive'
      });
    }
  });

  const handlePreview = () => {
    if (!selectedShipment || !selectedDocType) {
      toast({
        title: 'Missing Information',
        description: 'Please select a shipment and document type first.',
        variant: 'destructive'
      });
      return;
    }

    previewMutation.mutate({
      shipmentId: selectedShipment,
      documentType: selectedDocType,
      language,
      customData: Object.keys(customData.shipper).some(key => customData.shipper[key as keyof typeof customData.shipper]) ||
                  Object.keys(customData.consignee).some(key => customData.consignee[key as keyof typeof customData.consignee]) ||
                  Object.keys(customData.terms).some(key => customData.terms[key as keyof typeof customData.terms])
                  ? customData : undefined
    });
  };

  const handleGenerate = () => {
    if (!selectedShipment || !selectedDocType) {
      toast({
        title: 'Missing Information',
        description: 'Please select a shipment and document type first.',
        variant: 'destructive'
      });
      return;
    }

    generateMutation.mutate({
      shipmentId: selectedShipment,
      documentType: selectedDocType,
      language,
      customData: Object.keys(customData.shipper).some(key => customData.shipper[key as keyof typeof customData.shipper]) ||
                  Object.keys(customData.consignee).some(key => customData.consignee[key as keyof typeof customData.consignee]) ||
                  Object.keys(customData.terms).some(key => customData.terms[key as keyof typeof customData.terms])
                  ? customData : undefined
    });
  };

  const getTransportIcon = (shipmentType: string) => {
    const type = shipmentType.toLowerCase();
    if (type.includes('air') || type.includes('express')) return <Plane className="w-4 h-4" />;
    if (type.includes('sea') || type.includes('ocean')) return <Ship className="w-4 h-4" />;
    if (type.includes('rail') || type.includes('train')) return <Truck className="w-4 h-4" />;
    return <Car className="w-4 h-4" />;
  };

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Document Generator</h1>
        <p className="text-gray-600 dark:text-gray-400">Generate professional logistics documents from your shipment data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Shipment Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Select Shipment
            </CardTitle>
            <CardDescription>Choose the shipment for document generation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="shipment-select">Shipment</Label>
              <Select value={selectedShipment?.toString() || ''} onValueChange={(value) => setSelectedShipment(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a shipment..." />
                </SelectTrigger>
                <SelectContent>
                  {shipmentsLoading ? (
                    <SelectItem value="loading" disabled>Loading shipments...</SelectItem>
                  ) : shipments.length === 0 ? (
                    <SelectItem value="no-shipments" disabled>No shipments available</SelectItem>
                  ) : (
                    shipments.map((shipment: Shipment) => (
                      <SelectItem key={shipment.id} value={shipment.id.toString()}>
                        <div className="flex items-center gap-2">
                          {getTransportIcon(shipment.shipmentType)}
                          <span>{shipment.trackingNumber}</span>
                          <Badge variant="secondary" className="text-xs">
                            {shipment.status}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedShipment && (
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                {(() => {
                  const shipment = shipments.find((s: Shipment) => s.id === selectedShipment);
                  if (!shipment) return null;
                  return (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Origin:</span>
                        <span>{shipment.origin}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Destination:</span>
                        <span>{shipment.destination}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Type:</span>
                        <span>{shipment.shipmentType}</span>
                      </div>
                      {shipment.weight && (
                        <div className="flex justify-between">
                          <span className="font-medium">Weight:</span>
                          <span>{shipment.weight} kg</span>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Document Type Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Document Type & Settings</CardTitle>
            <CardDescription>Choose document type and language preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="doc-type-select">Document Type</Label>
              <Select value={selectedDocType} onValueChange={setSelectedDocType} disabled={!selectedShipment}>
                <SelectTrigger>
                  <SelectValue placeholder="Select document type..." />
                </SelectTrigger>
                <SelectContent>
                  {docTypesLoading ? (
                    <SelectItem value="loading" disabled>Loading document types...</SelectItem>
                  ) : documentTypes.length === 0 ? (
                    <SelectItem value="no-types" disabled>Select a shipment first</SelectItem>
                  ) : (
                    documentTypes.map((docType: DocumentType) => (
                      <SelectItem key={docType.type} value={docType.type}>
                        <div className="space-y-1">
                          <div className="font-medium">{docType.name}</div>
                          <div className="text-sm text-gray-500">{docType.description}</div>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="language-select">Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="fr">Français</SelectItem>
                  <SelectItem value="es">Español</SelectItem>
                  <SelectItem value="de">Deutsch</SelectItem>
                  <SelectItem value="zh">中文</SelectItem>
                  <SelectItem value="ja">日本語</SelectItem>
                  <SelectItem value="ar">العربية</SelectItem>
                  <SelectItem value="pt">Português</SelectItem>
                  <SelectItem value="it">Italiano</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Custom Data Override */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Information (Optional)</CardTitle>
          <CardDescription>Override default information with custom details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Shipper Information */}
            <div className="space-y-4">
              <h3 className="font-semibold">Shipper Information</h3>
              <div className="space-y-2">
                <Label htmlFor="shipper-name">Company Name</Label>
                <Input
                  id="shipper-name"
                  value={customData.shipper.name}
                  onChange={(e) => setCustomData(prev => ({
                    ...prev,
                    shipper: { ...prev.shipper, name: e.target.value }
                  }))}
                  placeholder="Leave blank to use default"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shipper-address">Address</Label>
                <Textarea
                  id="shipper-address"
                  value={customData.shipper.address}
                  onChange={(e) => setCustomData(prev => ({
                    ...prev,
                    shipper: { ...prev.shipper, address: e.target.value }
                  }))}
                  placeholder="Leave blank to use default"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="shipper-phone">Phone</Label>
                  <Input
                    id="shipper-phone"
                    value={customData.shipper.phone}
                    onChange={(e) => setCustomData(prev => ({
                      ...prev,
                      shipper: { ...prev.shipper, phone: e.target.value }
                    }))}
                    placeholder="Phone number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shipper-email">Email</Label>
                  <Input
                    id="shipper-email"
                    type="email"
                    value={customData.shipper.email}
                    onChange={(e) => setCustomData(prev => ({
                      ...prev,
                      shipper: { ...prev.shipper, email: e.target.value }
                    }))}
                    placeholder="Email address"
                  />
                </div>
              </div>
            </div>

            {/* Consignee Information */}
            <div className="space-y-4">
              <h3 className="font-semibold">Consignee Information</h3>
              <div className="space-y-2">
                <Label htmlFor="consignee-name">Company Name</Label>
                <Input
                  id="consignee-name"
                  value={customData.consignee.name}
                  onChange={(e) => setCustomData(prev => ({
                    ...prev,
                    consignee: { ...prev.consignee, name: e.target.value }
                  }))}
                  placeholder="Leave blank to use default"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="consignee-address">Address</Label>
                <Textarea
                  id="consignee-address"
                  value={customData.consignee.address}
                  onChange={(e) => setCustomData(prev => ({
                    ...prev,
                    consignee: { ...prev.consignee, address: e.target.value }
                  }))}
                  placeholder="Leave blank to use default"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="consignee-phone">Phone</Label>
                  <Input
                    id="consignee-phone"
                    value={customData.consignee.phone}
                    onChange={(e) => setCustomData(prev => ({
                      ...prev,
                      consignee: { ...prev.consignee, phone: e.target.value }
                    }))}
                    placeholder="Phone number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="consignee-email">Email</Label>
                  <Input
                    id="consignee-email"
                    type="email"
                    value={customData.consignee.email}
                    onChange={(e) => setCustomData(prev => ({
                      ...prev,
                      consignee: { ...prev.consignee, email: e.target.value }
                    }))}
                    placeholder="Email address"
                  />
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Terms and Conditions */}
          <div className="space-y-4">
            <h3 className="font-semibold">Terms & Special Instructions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="payment-terms">Payment Terms</Label>
                <Input
                  id="payment-terms"
                  value={customData.terms.paymentTerms}
                  onChange={(e) => setCustomData(prev => ({
                    ...prev,
                    terms: { ...prev.terms, paymentTerms: e.target.value }
                  }))}
                  placeholder="e.g., Net 30 days"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="freight-terms">Freight Terms</Label>
                <Input
                  id="freight-terms"
                  value={customData.terms.freightTerms}
                  onChange={(e) => setCustomData(prev => ({
                    ...prev,
                    terms: { ...prev.terms, freightTerms: e.target.value }
                  }))}
                  placeholder="e.g., FOB Origin"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="special-instructions">Special Instructions</Label>
              <Textarea
                id="special-instructions"
                value={customData.terms.specialInstructions}
                onChange={(e) => setCustomData(prev => ({
                  ...prev,
                  terms: { ...prev.terms, specialInstructions: e.target.value }
                }))}
                placeholder="Any special handling or delivery instructions"
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button
          variant="outline"
          onClick={handlePreview}
          disabled={!selectedShipment || !selectedDocType || previewMutation.isPending}
          className="flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          {previewMutation.isPending ? 'Previewing...' : 'Preview Document'}
        </Button>
        
        <Button
          onClick={handleGenerate}
          disabled={!selectedShipment || !selectedDocType || generateMutation.isPending}
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {generateMutation.isPending ? 'Generating...' : 'Generate & Download PDF'}
        </Button>
      </div>
    </div>
  );
}