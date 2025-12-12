import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  FileText, 
  Download, 
  Plus, 
  ChevronDown,
  Search, 
  Filter,
  Calendar,
  DollarSign,
  User,
  MapPin,
  Package,
  Truck,
  Eye,
  Edit,
  Trash2,
  Copy,
  Ship
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PremiumFeatureLock } from '@/components/PremiumFeatureLock';

interface DocumentTemplate {
  id: string;
  name: string;
  type: 'bill_of_lading' | 'commercial_invoice' | 'packing_list' | 'delivery_order' | 'cmr' | 'air_waybill';
  description: string;
  fields: string[];
  isActive: boolean;
}

interface Document {
  id: string;
  templateId: string;
  documentNumber: string;
  type: string;
  status: 'draft' | 'generated' | 'sent' | 'signed';
  createdAt: string;
  updatedAt: string;
  shipper: {
    name: string;
    address: string;
    city: string;
    country: string;
    phone: string;
    email: string;
  };
  consignee: {
    name: string;
    address: string;
    city: string;
    country: string;
    phone: string;
    email: string;
  };
  items: Array<{
    description: string;
    quantity: number;
    weight: number;
    value: number;
    hsCode?: string;
  }>;
  totalWeight: number;
  totalValue: number;
  currency: string;
  customCharges: {
    freightCharges: number;
    insurance: number;
    otherCharges: number;
    description: string;
  };
}

const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'bol',
    name: 'Bill of Lading',
    type: 'bill_of_lading',
    description: 'Standard Bill of Lading for ocean freight',
    fields: ['shipper', 'consignee', 'items', 'vessel', 'port_of_loading', 'port_of_discharge'],
    isActive: true
  },
  {
    id: 'ci',
    name: 'Commercial Invoice',
    type: 'commercial_invoice',
    description: 'Commercial invoice for customs clearance',
    fields: ['shipper', 'consignee', 'items', 'incoterms', 'payment_terms'],
    isActive: true
  },
  {
    id: 'pl',
    name: 'Packing List',
    type: 'packing_list',
    description: 'Detailed packing list for shipments',
    fields: ['shipper', 'consignee', 'items', 'packaging_details'],
    isActive: true
  },
  {
    id: 'do',
    name: 'Delivery Order',
    type: 'delivery_order',
    description: 'Delivery order for final mile delivery',
    fields: ['shipper', 'consignee', 'items', 'delivery_instructions'],
    isActive: true
  },
  {
    id: 'cmr',
    name: 'CMR Document',
    type: 'cmr',
    description: 'International road transport document',
    fields: ['shipper', 'consignee', 'carrier', 'items', 'route'],
    isActive: true
  },
  {
    id: 'awb',
    name: 'Air Waybill',
    type: 'air_waybill',
    description: 'Air transport document',
    fields: ['shipper', 'consignee', 'items', 'flight_details'],
    isActive: true
  }
];

export default function DocumentManagementPage() {
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showCreateDocument, setShowCreateDocument] = useState(false);
  const [showGenerateDocument, setShowGenerateDocument] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [selectedShipment, setSelectedShipment] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [documentForm, setDocumentForm] = useState({
    templateId: '',
    shipper: {
      name: '',
      address: '',
      city: '',
      country: '',
      phone: '',
      email: ''
    },
    consignee: {
      name: '',
      address: '',
      city: '',
      country: '',
      phone: '',
      email: ''
    },
    items: [{
      description: '',
      quantity: 1,
      weight: 0,
      value: 0,
      hsCode: ''
    }],
    currency: 'USD',
    customCharges: {
      freightCharges: 0,
      insurance: 0,
      otherCharges: 0,
      description: ''
    },
    additionalInfo: {
      incoterms: '',
      portOfLoading: '',
      portOfDischarge: '',
      vesselVoyage: '',
      containerNumber: '',
      sealNumber: '',
      loadingDate: '',
      deliveryDate: ''
    }
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check subscription status for document access
  interface SubscriptionStatus {
    isTrial: boolean;
    isSubscribed: boolean;
    trialEndsAt: string | null;
    daysRemaining: number | null;
    subscriptionStatus: string;
    hasAiAccess: boolean;
    hasDocumentAccess: boolean;
  }

  const { data: subscriptionStatus } = useQuery<SubscriptionStatus>({
    queryKey: ['/api/subscription/status'],
    queryFn: async () => {
      const response = await fetch('/api/subscription/status', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch subscription status');
      return response.json();
    },
  });

  // Fetch documents
  const { data: documents = [], isLoading: documentsLoading } = useQuery({
    queryKey: ['/api/documents'],
    queryFn: async () => {
      const response = await fetch('/api/documents', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch documents');
      return response.json();
    },
  });

  // Fetch shipments for origin/destination selection
  const { data: shipmentsData } = useQuery({
    queryKey: ['/api/shipments'],
    queryFn: async () => {
      const response = await fetch('/api/shipments', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch shipments');
      return response.json();
    },
  });

  // Extract shipments array from response
  const shipments = shipmentsData?.shipments || [];

  // Create document mutation
  const createDocumentMutation = useMutation({
    mutationFn: async (documentData: any) => {
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(documentData)
      });
      if (!response.ok) throw new Error('Failed to create document');
      return response.json();
    },
    onSuccess: async (createdDocument, documentData) => {
      // First show success message for document creation
      toast({
        title: 'Document Created',
        description: 'Document has been successfully created.'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      
      // Then automatically generate and download the PDF
      try {
        // Get selected shipment data for origin/destination
        const selectedShipmentData = selectedShipment && selectedShipment !== 'manual' ? 
          shipments.find((s: any) => s.id === parseInt(selectedShipment)) : null;
        
        const pdfResponse = await fetch('/api/documents/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ 
            shipmentId: selectedShipment || createdDocument.id || '1',
            documentType: documentData.templateId || 'bol',
            documentData: {
              trackingNumber: createdDocument.documentNumber || `TRK-${Date.now()}`,
              shipper: documentData.shipper,
              consignee: documentData.consignee,
              items: documentData.items,
              totalWeight: documentData.totalWeight,
              totalValue: documentData.totalValue,
              currency: documentData.currency || 'USD',
              customCharges: documentData.customCharges || { freightCharges: 0, insurance: 0, otherCharges: 0, description: '' },
              origin: selectedShipmentData?.origin || documentData.additionalInfo?.portOfLoading || 'Not specified',
              destination: selectedShipmentData?.destination || documentData.additionalInfo?.portOfDischarge || 'Not specified',
              serviceType: selectedShipmentData?.shipmentType || 'Standard'
            }
          })
        });
        
        if (pdfResponse.ok) {
          const blob = await pdfResponse.blob();
          if (blob && blob.size > 0) {
            // Enhanced mobile-friendly PDF download
            const url = window.URL.createObjectURL(blob);
            const fileName = `FreightMind_${documentData.templateId || 'document'}_${Date.now()}.pdf`;
            
            // Check if we're on a mobile device
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            
            if (isMobile) {
              // For mobile devices, use enhanced mobile handling
              try {
                const newWindow = window.open(url, '_blank');
                
                if (newWindow && !newWindow.closed) {
                  setTimeout(() => {
                    try {
                      newWindow.document.title = fileName;
                    } catch (e) {
                      // Ignore cross-origin errors
                    }
                  }, 100);
                  
                  toast({
                    title: 'PDF Opened',
                    description: 'PDF opened in new tab. Use browser menu to download or share.',
                  });
                } else {
                  // Create clickable link for mobile users when popup is blocked
                  const downloadLink = document.createElement('a');
                  downloadLink.href = url;
                  downloadLink.download = fileName;
                  downloadLink.target = '_blank';
                  downloadLink.style.position = 'fixed';
                  downloadLink.style.top = '50%';
                  downloadLink.style.left = '50%';
                  downloadLink.style.transform = 'translate(-50%, -50%)';
                  downloadLink.style.zIndex = '9999';
                  downloadLink.style.padding = '15px 25px';
                  downloadLink.style.backgroundColor = '#10b981';
                  downloadLink.style.color = 'white';
                  downloadLink.style.borderRadius = '8px';
                  downloadLink.style.textDecoration = 'none';
                  downloadLink.style.fontSize = '16px';
                  downloadLink.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
                  downloadLink.textContent = `📄 Tap to Open: ${fileName.substring(0, 25)}...`;
                  
                  downloadLink.addEventListener('click', () => {
                    setTimeout(() => {
                      if (document.body.contains(downloadLink)) {
                        document.body.removeChild(downloadLink);
                      }
                    }, 1000);
                  });
                  
                  document.body.appendChild(downloadLink);
                  
                  setTimeout(() => {
                    if (document.body.contains(downloadLink)) {
                      document.body.removeChild(downloadLink);
                    }
                  }, 10000);
                  
                  toast({
                    title: 'PDF Ready for Mobile',
                    description: 'Tap the green button to open your PDF document.',
                  });
                }
              } catch (mobileError) {
                console.error('Mobile PDF error:', mobileError);
                window.location.href = url;
                toast({
                  title: 'PDF Loading',
                  description: 'PDF is loading in your browser.',
                });
              }
            } else {
              // Desktop: Use traditional download
              const a = document.createElement('a');
              a.href = url;
              a.download = fileName;
              a.style.display = 'none';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              
              toast({
                title: 'PDF Downloaded',
                description: 'Document PDF has been downloaded to your device.',
              });
            }
            
            // Clean up
            setTimeout(() => {
              try {
                window.URL.revokeObjectURL(url);
              } catch (cleanupError) {
                console.warn('Cleanup error:', cleanupError);
              }
            }, 5000);
          }
        }
      } catch (pdfError) {
        console.warn('PDF generation failed:', pdfError);
        // Don't show error to user since document was created successfully
      }
      
      setShowCreateDocument(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to create document. Please try again.',
        variant: 'destructive'
      });
    }
  });

  // Delete document mutation
  const deleteDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to delete document');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Document Deleted',
        description: 'Document has been successfully deleted.'
      });
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: `Failed to delete document: ${error.message}`,
        variant: 'destructive'
      });
    }
  });

  // Generate document mutation with shipment data
  const generateDocumentMutation = useMutation({
    mutationFn: async ({ shipmentId, documentType }: { shipmentId?: string, documentType: string }) => {
      // Get selected shipment data for origin/destination
      const selectedShipmentData = selectedShipment && selectedShipment !== 'manual' ? 
        shipments.find((s: any) => s.id === parseInt(selectedShipment)) : null;
      
      const response = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ 
          shipmentId: selectedShipment || shipmentId || '1',
          documentType,
          documentData: {
            trackingNumber: `TRK-${Date.now()}`,
            shipper: documentForm.shipper,
            consignee: documentForm.consignee,
            items: documentForm.items,
            totalWeight: calculateTotals().totalWeight,
            totalValue: calculateTotals().totalValue,
            currency: documentForm.currency,
            customCharges: documentForm.customCharges || { freightCharges: 0, insurance: 0, otherCharges: 0, description: '' },
            incoterms: documentForm.additionalInfo.incoterms || 'FOB',
            origin: selectedShipmentData?.origin || documentForm.additionalInfo?.portOfLoading || 'Not specified',
            destination: selectedShipmentData?.destination || documentForm.additionalInfo?.portOfDischarge || 'Not specified',
            serviceType: selectedShipmentData?.shipmentType || 'Standard'
          }
        })
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate document: ${errorText}`);
      }
      return response.blob();
    },
    onSuccess: (blob, variables) => {
      // Check if we got a valid PDF blob
      if (!blob || blob.size === 0) {
        toast({
          title: 'Error',
          description: 'Empty or invalid PDF received. Please try again.',
          variant: 'destructive'
        });
        return;
      }

      // Enhanced mobile-friendly PDF download
      try {
        const url = window.URL.createObjectURL(blob);
        const fileName = `FreightMind_${variables.documentType}_${Date.now()}.pdf`;
        
        // Check if we're on a mobile device
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (isMobile) {
          // For mobile devices, use multiple fallback approaches
          try {
            // First attempt: Try to open in new tab (may be blocked by popup blocker)
            const newWindow = window.open(url, '_blank');
            
            if (newWindow && !newWindow.closed) {
              // New window opened successfully
              setTimeout(() => {
                try {
                  newWindow.document.title = fileName;
                } catch (e) {
                  // Ignore cross-origin errors
                }
              }, 100);
              
              toast({
                title: 'PDF Opened',
                description: 'PDF opened in new tab. Use browser menu to download or share.',
              });
            } else {
              // Popup was blocked or failed, use alternative approaches
              
              // Create a temporary link that user can click
              const downloadLink = document.createElement('a');
              downloadLink.href = url;
              downloadLink.download = fileName;
              downloadLink.target = '_blank';
              downloadLink.style.position = 'fixed';
              downloadLink.style.top = '50%';
              downloadLink.style.left = '50%';
              downloadLink.style.transform = 'translate(-50%, -50%)';
              downloadLink.style.zIndex = '9999';
              downloadLink.style.padding = '15px 25px';
              downloadLink.style.backgroundColor = '#3b82f6';
              downloadLink.style.color = 'white';
              downloadLink.style.borderRadius = '8px';
              downloadLink.style.textDecoration = 'none';
              downloadLink.style.fontSize = '16px';
              downloadLink.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
              downloadLink.textContent = `📱 Tap to Open PDF: ${fileName.substring(0, 30)}...`;
              
              // Add click handler to remove the link after clicking
              downloadLink.addEventListener('click', () => {
                setTimeout(() => {
                  if (document.body.contains(downloadLink)) {
                    document.body.removeChild(downloadLink);
                  }
                }, 1000);
              });
              
              document.body.appendChild(downloadLink);
              
              // Auto-remove the link after 10 seconds if not clicked
              setTimeout(() => {
                if (document.body.contains(downloadLink)) {
                  document.body.removeChild(downloadLink);
                }
              }, 10000);
              
              toast({
                title: 'PDF Ready for Mobile',
                description: 'Tap the blue button that appeared to open your PDF.',
              });
            }
          } catch (mobileError) {
            console.error('Mobile PDF handling error:', mobileError);
            // Final fallback: direct navigation
            window.location.href = url;
            toast({
              title: 'PDF Loading',
              description: 'PDF is loading in your browser.',
            });
          }
        } else {
          // Desktop: Use traditional download approach
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          
          toast({
            title: 'PDF Downloaded',
            description: 'PDF document has been downloaded to your device.',
          });
        }
        
        // Clean up after delay
        setTimeout(() => {
          try {
            window.URL.revokeObjectURL(url);
          } catch (cleanupError) {
            console.warn('Cleanup error:', cleanupError);
          }
        }, 5000); // Longer delay for mobile
        
      } catch (downloadError) {
        console.error('Download error:', downloadError);
        toast({
          title: 'Download Error',
          description: 'Failed to process PDF. Please try again.',
          variant: 'destructive'
        });
        return;
      }
      
      toast({
        title: 'Document Downloaded',
        description: 'PDF document has been generated and downloaded automatically.'
      });
      setShowGenerateDocument(false);
    },
    onError: (error) => {
      console.error('Document generation error:', error);
      toast({
        title: 'Error',
        description: `Failed to generate document: ${error.message}`,
        variant: 'destructive'
      });
    }
  });

  // Handle shipment selection to populate origin/destination
  const handleShipmentSelection = (shipmentId: string) => {
    setSelectedShipment(shipmentId);
    
    if (shipmentId && shipmentId !== 'manual') {
      const selectedShipmentData = shipments.find((s: any) => s.id === parseInt(shipmentId));
      if (selectedShipmentData) {
        setDocumentForm(prev => ({
          ...prev,
          additionalInfo: {
            ...prev.additionalInfo,
            portOfLoading: selectedShipmentData.origin || '',
            portOfDischarge: selectedShipmentData.destination || ''
          }
        }));
      }
    } else if (shipmentId === 'manual') {
      // Clear the fields for manual entry
      setDocumentForm(prev => ({
        ...prev,
        additionalInfo: {
          ...prev.additionalInfo,
          portOfLoading: '',
          portOfDischarge: ''
        }
      }));
    }
  };

  const resetForm = () => {
    setDocumentForm({
      templateId: '',
      shipper: { name: '', address: '', city: '', country: '', phone: '', email: '' },
      consignee: { name: '', address: '', city: '', country: '', phone: '', email: '' },
      items: [{ description: '', quantity: 1, weight: 0, value: 0, hsCode: '' }],
      currency: 'USD',
      customCharges: { freightCharges: 0, insurance: 0, otherCharges: 0, description: '' },
      additionalInfo: {
        incoterms: '', portOfLoading: '', portOfDischarge: '', vesselVoyage: '',
        containerNumber: '', sealNumber: '', loadingDate: '', deliveryDate: ''
      }
    });
    setSelectedTemplate('');
    setSelectedShipment('');
  };

  const addItem = () => {
    setDocumentForm(prev => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, weight: 0, value: 0, hsCode: '' }]
    }));
  };

  const removeItem = (index: number) => {
    setDocumentForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setDocumentForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const calculateTotals = () => {
    const totalWeight = documentForm.items.reduce((sum, item) => sum + item.weight, 0);
    const totalValue = documentForm.items.reduce((sum, item) => sum + item.value, 0);
    return { totalWeight, totalValue };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { totalWeight, totalValue } = calculateTotals();
    
    const documentData = {
      ...documentForm,
      templateId: selectedTemplate,
      totalWeight,
      totalValue,
      documentNumber: `DOC-${Date.now()}`,
      status: 'draft'
    };
    
    createDocumentMutation.mutate(documentData);
  };

  const filteredDocuments = documents.filter((doc: Document) => {
    const matchesSearch = doc.documentNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.shipper?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.consignee?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-500';
      case 'generated': return 'bg-blue-500';
      case 'sent': return 'bg-yellow-500';
      case 'signed': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  // DEVELOPMENT MODE: All users have document access - premium lock removed

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white truncate">Document Management</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1 text-sm sm:text-base">Create, manage, and generate shipping documents</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
            <Dialog open={showGenerateDocument} onOpenChange={setShowGenerateDocument}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto justify-center">
                  <Download className="h-4 w-4" />
                  <span className="hidden xs:inline">Generate Document</span>
                  <span className="xs:hidden">Generate</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Generate Document</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label className="text-gray-900 dark:text-white">Document Type</Label>
                    <Select onValueChange={(value) => setSelectedTemplate(value)}>
                      <SelectTrigger className="flex items-center justify-between bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                        <SelectValue placeholder="Select document type" />
                        <ChevronDown className="h-4 w-4 opacity-50" />
                      </SelectTrigger>
                      <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                        <SelectItem value="bill_of_lading" className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Bill of Lading</SelectItem>
                        <SelectItem value="commercial_invoice" className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Commercial Invoice</SelectItem>
                        <SelectItem value="packing_list" className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Packing List</SelectItem>
                        <SelectItem value="delivery_order" className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Delivery Order</SelectItem>
                        <SelectItem value="cmr" className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">CMR Document</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <Label className="text-gray-900 dark:text-white font-medium">Shipper Name</Label>
                      <Input 
                        value={documentForm.shipper.name}
                        onChange={(e) => setDocumentForm(prev => ({
                          ...prev,
                          shipper: { ...prev.shipper, name: e.target.value }
                        }))}
                        placeholder="Enter shipper name"
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-900 dark:text-white font-medium">Consignee Name</Label>
                      <Input 
                        value={documentForm.consignee.name}
                        onChange={(e) => setDocumentForm(prev => ({
                          ...prev,
                          consignee: { ...prev.consignee, name: e.target.value }
                        }))}
                        placeholder="Enter consignee name"
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <Label className="text-gray-900 dark:text-white font-medium">Shipper Address</Label>
                      <Textarea 
                        value={documentForm.shipper.address}
                        onChange={(e) => setDocumentForm(prev => ({
                          ...prev,
                          shipper: { ...prev.shipper, address: e.target.value }
                        }))}
                        placeholder="Enter shipper address"
                        rows={3}
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-900 dark:text-white font-medium">Consignee Address</Label>
                      <Textarea 
                        value={documentForm.consignee.address}
                        onChange={(e) => setDocumentForm(prev => ({
                          ...prev,
                          consignee: { ...prev.consignee, address: e.target.value }
                        }))}
                        placeholder="Enter consignee address"
                        rows={3}
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-gray-900 dark:text-white font-medium">Item Description</Label>
                    <Input 
                      value={documentForm.items[0]?.description || ''}
                      onChange={(e) => setDocumentForm(prev => ({
                        ...prev,
                        items: prev.items.length > 0 ? [{
                          ...prev.items[0],
                          description: e.target.value
                        }] : [{
                          description: e.target.value,
                          quantity: 1,
                          weight: 0,
                          value: 0,
                          hsCode: ''
                        }]
                      }))}
                      placeholder="Enter item description"
                      className="text-gray-900 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-gray-900 dark:text-white font-medium">Quantity</Label>
                      <Input 
                        type="number"
                        value={documentForm.items[0]?.quantity || 1}
                        onChange={(e) => setDocumentForm(prev => ({
                          ...prev,
                          items: [{
                            ...prev.items[0],
                            quantity: parseInt(e.target.value) || 1
                          }]
                        }))}
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-900 dark:text-white font-medium">Weight (kg)</Label>
                      <Input 
                        type="number"
                        value={documentForm.items[0]?.weight || 0}
                        onChange={(e) => setDocumentForm(prev => ({
                          ...prev,
                          items: [{
                            ...prev.items[0],
                            weight: parseFloat(e.target.value) || 0
                          }]
                        }))}
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-900 dark:text-white font-medium">Value ($)</Label>
                      <Input 
                        type="number"
                        value={documentForm.items[0]?.value || 0}
                        onChange={(e) => setDocumentForm(prev => ({
                          ...prev,
                          items: [{
                            ...prev.items[0],
                            value: parseFloat(e.target.value) || 0
                          }]
                        }))}
                        className="text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setShowGenerateDocument(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => {
                        if (selectedTemplate) {
                          generateDocumentMutation.mutate({ 
                            documentType: selectedTemplate 
                          });
                        }
                      }}
                      disabled={!selectedTemplate || generateDocumentMutation.isPending}
                    >
                      {generateDocumentMutation.isPending ? 'Generating...' : 'Generate PDF'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Dialog open={showCreateDocument} onOpenChange={setShowCreateDocument}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2 w-full sm:w-auto justify-center">
                  <Plus className="h-4 w-4" />
                  <span className="hidden xs:inline">Create Document</span>
                  <span className="xs:hidden">Create</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-6xl mx-4 max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Document</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Template Selection */}
                <div>
                  <Label className="text-gray-900 dark:text-white">Document Template</Label>
                  <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                    <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                      <SelectValue placeholder="Select document template" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                      {DOCUMENT_TEMPLATES.map(template => (
                        <SelectItem key={template.id} value={template.id} className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                          {template.name} - {template.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Shipment Selection for Origin/Destination */}
                <div>
                  <Label className="text-gray-900 dark:text-white">Select Shipment for Origin/Destination</Label>
                  <Select value={selectedShipment} onValueChange={handleShipmentSelection}>
                    <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                      <SelectValue placeholder="Choose shipment or enter manually" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                      <SelectItem value="manual" className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">
                        ✏️ Enter Manually
                      </SelectItem>
                      {shipments.length > 0 ? (
                        shipments.map((shipment: any) => (
                          <SelectItem 
                            key={shipment.id} 
                            value={shipment.id.toString()} 
                            className="text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            🚚 {shipment.trackingNumber} - {shipment.origin} → {shipment.destination}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no_shipments" disabled className="text-gray-500">
                          No shipments available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {selectedShipment && selectedShipment !== 'manual' && selectedShipment !== 'no_shipments' && (
                    <p className="text-sm text-green-600 mt-2">
                      ✓ Origin and destination will be populated from selected shipment
                    </p>
                  )}
                </div>

                {selectedTemplate && (
                  <>
                    {/* Shipper Information */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <User className="h-5 w-5" />
                          Shipper Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <div>
                          <Label htmlFor="shipperName">Company Name</Label>
                          <Input
                            id="shipperName"
                            value={documentForm.shipper.name}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              shipper: { ...prev.shipper, name: e.target.value }
                            }))}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="shipperEmail">Email</Label>
                          <Input
                            id="shipperEmail"
                            type="email"
                            value={documentForm.shipper.email}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              shipper: { ...prev.shipper, email: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="shipperAddress">Address</Label>
                          <Input
                            id="shipperAddress"
                            value={documentForm.shipper.address}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              shipper: { ...prev.shipper, address: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="shipperPhone">Phone</Label>
                          <Input
                            id="shipperPhone"
                            value={documentForm.shipper.phone}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              shipper: { ...prev.shipper, phone: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="shipperCity">City</Label>
                          <Input
                            id="shipperCity"
                            value={documentForm.shipper.city}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              shipper: { ...prev.shipper, city: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="shipperCountry">Country</Label>
                          <Input
                            id="shipperCountry"
                            value={documentForm.shipper.country}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              shipper: { ...prev.shipper, country: e.target.value }
                            }))}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Consignee Information */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <MapPin className="h-5 w-5" />
                          Consignee Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <div>
                          <Label htmlFor="consigneeName">Company Name</Label>
                          <Input
                            id="consigneeName"
                            value={documentForm.consignee.name}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              consignee: { ...prev.consignee, name: e.target.value }
                            }))}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="consigneeEmail">Email</Label>
                          <Input
                            id="consigneeEmail"
                            type="email"
                            value={documentForm.consignee.email}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              consignee: { ...prev.consignee, email: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="consigneeAddress">Address</Label>
                          <Input
                            id="consigneeAddress"
                            value={documentForm.consignee.address}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              consignee: { ...prev.consignee, address: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="consigneePhone">Phone</Label>
                          <Input
                            id="consigneePhone"
                            value={documentForm.consignee.phone}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              consignee: { ...prev.consignee, phone: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="consigneeCity">City</Label>
                          <Input
                            id="consigneeCity"
                            value={documentForm.consignee.city}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              consignee: { ...prev.consignee, city: e.target.value }
                            }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="consigneeCountry">Country</Label>
                          <Input
                            id="consigneeCountry"
                            value={documentForm.consignee.country}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              consignee: { ...prev.consignee, country: e.target.value }
                            }))}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Items */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Package className="h-5 w-5" />
                          Items
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {documentForm.items.map((item, index) => (
                          <div key={index} className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-4 p-4 border rounded">
                            <div className="col-span-2">
                              <Label>Description</Label>
                              <Input
                                value={item.description}
                                onChange={(e) => updateItem(index, 'description', e.target.value)}
                                placeholder="Item description"
                              />
                            </div>
                            <div>
                              <Label>Quantity</Label>
                              <Input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))}
                              />
                            </div>
                            <div>
                              <Label>Weight (kg)</Label>
                              <Input
                                type="number"
                                step="0.01"
                                value={item.weight}
                                onChange={(e) => updateItem(index, 'weight', parseFloat(e.target.value))}
                              />
                            </div>
                            <div>
                              <Label>Value</Label>
                              <Input
                                type="number"
                                step="0.01"
                                value={item.value}
                                onChange={(e) => updateItem(index, 'value', parseFloat(e.target.value))}
                                placeholder="Enter manually"
                              />
                            </div>
                            <div>
                              <Label>HS Code</Label>
                              <Input
                                value={item.hsCode}
                                onChange={(e) => updateItem(index, 'hsCode', e.target.value)}
                                placeholder="Optional"
                              />
                            </div>
                            {documentForm.items.length > 1 && (
                              <div className="flex items-end">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => removeItem(index)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                        <Button type="button" variant="outline" onClick={addItem}>
                          <Plus className="h-4 w-4 mr-2" />
                          Add Item
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Charges and Pricing */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <DollarSign className="h-5 w-5" />
                          Charges & Pricing (Manual Entry)
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="freightCharges">Freight Charges</Label>
                          <Input
                            id="freightCharges"
                            type="number"
                            step="0.01"
                            value={documentForm.customCharges.freightCharges}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              customCharges: { ...prev.customCharges, freightCharges: parseFloat(e.target.value) || 0 }
                            }))}
                            placeholder="Enter amount"
                          />
                        </div>
                        <div>
                          <Label htmlFor="insurance">Insurance</Label>
                          <Input
                            id="insurance"
                            type="number"
                            step="0.01"
                            value={documentForm.customCharges.insurance}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              customCharges: { ...prev.customCharges, insurance: parseFloat(e.target.value) || 0 }
                            }))}
                            placeholder="Enter amount"
                          />
                        </div>
                        <div>
                          <Label htmlFor="otherCharges">Other Charges</Label>
                          <Input
                            id="otherCharges"
                            type="number"
                            step="0.01"
                            value={documentForm.customCharges.otherCharges}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              customCharges: { ...prev.customCharges, otherCharges: parseFloat(e.target.value) || 0 }
                            }))}
                            placeholder="Enter amount"
                          />
                        </div>
                        <div className="col-span-3">
                          <Label htmlFor="chargesDescription">Charges Description</Label>
                          <Textarea
                            id="chargesDescription"
                            value={documentForm.customCharges.description}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              customCharges: { ...prev.customCharges, description: e.target.value }
                            }))}
                            placeholder="Describe the charges..."
                          />
                        </div>
                        <div>
                          <Label htmlFor="currency">Currency</Label>
                          <Select 
                            value={documentForm.currency} 
                            onValueChange={(value) => setDocumentForm(prev => ({ ...prev, currency: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="USD">USD</SelectItem>
                              <SelectItem value="EUR">EUR</SelectItem>
                              <SelectItem value="GBP">GBP</SelectItem>
                              <SelectItem value="CNY">CNY</SelectItem>
                              <SelectItem value="JPY">JPY</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Transport Information */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Ship className="h-5 w-5" />
                          Transport Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <div>
                          <Label htmlFor="portOfLoading">Port of Loading / Origin</Label>
                          <Input
                            id="portOfLoading"
                            value={documentForm.additionalInfo.portOfLoading}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              additionalInfo: { ...prev.additionalInfo, portOfLoading: e.target.value }
                            }))}
                            placeholder={selectedShipment && selectedShipment !== 'manual' ? "Auto-populated from shipment" : "Enter port of loading"}
                            className={selectedShipment && selectedShipment !== 'manual' ? "bg-green-50 border-green-300" : ""}
                          />
                          {selectedShipment && selectedShipment !== 'manual' && (
                            <p className="text-xs text-green-600 mt-1">✓ Populated from selected shipment</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="portOfDischarge">Port of Discharge / Destination</Label>
                          <Input
                            id="portOfDischarge"
                            value={documentForm.additionalInfo.portOfDischarge}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              additionalInfo: { ...prev.additionalInfo, portOfDischarge: e.target.value }
                            }))}
                            placeholder={selectedShipment && selectedShipment !== 'manual' ? "Auto-populated from shipment" : "Enter port of discharge"}
                            className={selectedShipment && selectedShipment !== 'manual' ? "bg-green-50 border-green-300" : ""}
                          />
                          {selectedShipment && selectedShipment !== 'manual' && (
                            <p className="text-xs text-green-600 mt-1">✓ Populated from selected shipment</p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="incoterms">Incoterms</Label>
                          <Select 
                            value={documentForm.additionalInfo.incoterms} 
                            onValueChange={(value) => setDocumentForm(prev => ({
                              ...prev,
                              additionalInfo: { ...prev.additionalInfo, incoterms: value }
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Incoterms" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="FOB">FOB - Free on Board</SelectItem>
                              <SelectItem value="CIF">CIF - Cost, Insurance & Freight</SelectItem>
                              <SelectItem value="CFR">CFR - Cost and Freight</SelectItem>
                              <SelectItem value="EXW">EXW - Ex Works</SelectItem>
                              <SelectItem value="FCA">FCA - Free Carrier</SelectItem>
                              <SelectItem value="CPT">CPT - Carriage Paid To</SelectItem>
                              <SelectItem value="CIP">CIP - Carriage and Insurance Paid To</SelectItem>
                              <SelectItem value="DAP">DAP - Delivered at Place</SelectItem>
                              <SelectItem value="DPU">DPU - Delivered at Place Unloaded</SelectItem>
                              <SelectItem value="DDP">DDP - Delivered Duty Paid</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="vesselVoyage">Vessel/Voyage</Label>
                          <Input
                            id="vesselVoyage"
                            value={documentForm.additionalInfo.vesselVoyage}
                            onChange={(e) => setDocumentForm(prev => ({
                              ...prev,
                              additionalInfo: { ...prev.additionalInfo, vesselVoyage: e.target.value }
                            }))}
                            placeholder="Enter vessel and voyage number"
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Totals Display */}
                    <Card>
                      <CardContent className="pt-6">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                          <div>
                            <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">Total Weight</p>
                            <p className="text-2xl font-bold">{calculateTotals().totalWeight.toFixed(2)} kg</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">Total Goods Value</p>
                            <p className="text-2xl font-bold">{documentForm.currency} {calculateTotals().totalValue.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-800 dark:text-gray-300 font-medium">Total Charges</p>
                            <p className="text-2xl font-bold">{documentForm.currency} {(
                              documentForm.customCharges.freightCharges + 
                              documentForm.customCharges.insurance + 
                              documentForm.customCharges.otherCharges
                            ).toFixed(2)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Form Actions */}
                    <div className="flex flex-col sm:flex-row justify-end gap-3">
                      <Button type="button" variant="outline" onClick={() => setShowCreateDocument(false)} className="w-full sm:w-auto">
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createDocumentMutation.isPending} className="w-full sm:w-auto">
                        {createDocumentMutation.isPending ? 'Creating...' : 'Create Document'}
                      </Button>
                    </div>
                  </>
                )}
              </form>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        <Tabs defaultValue="documents" className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-2 h-auto">
            <TabsTrigger value="documents" className="text-sm sm:text-base py-2 sm:py-3">Documents</TabsTrigger>
            <TabsTrigger value="templates" className="text-sm sm:text-base py-2 sm:py-3">Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="space-y-4 sm:space-y-6">
            {/* Filters */}
            <Card>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search documents..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-48">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="generated">Generated</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                      <SelectItem value="signed">Signed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Documents List */}
            <div className="grid gap-4">
              {documentsLoading ? (
                <div className="text-center py-8">Loading documents...</div>
              ) : filteredDocuments.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-800 dark:text-gray-300">No documents found</p>
                </div>
              ) : (
                filteredDocuments.map((document: Document) => (
                  <Card key={document.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex flex-col space-y-4 sm:space-y-0 sm:flex-row sm:items-center justify-between">
                        <div className="flex items-start sm:items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex-shrink-0">
                            <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-col xs:flex-row xs:items-center gap-2">
                              <h3 className="font-semibold text-gray-900 dark:text-white truncate text-sm sm:text-base">{document.documentNumber}</h3>
                              {document.id.startsWith('doc-001') || document.id.startsWith('doc-002') ? (
                                <Badge variant="warning" className="text-xs w-fit">Demo</Badge>
                              ) : (
                                <Badge variant="success" className="text-xs w-fit">User Created</Badge>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                              {document.shipper?.name} → {document.consignee?.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500">
                              Created: {new Date(document.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 min-w-0">
                          <Badge className={`${getStatusColor(document.status)} text-white w-fit self-start sm:self-center text-xs`}>
                            {document.status}
                          </Badge>
                          <div className="flex flex-col xs:flex-row gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => generateDocumentMutation.mutate({ 
                                shipmentId: document.id, 
                                documentType: document.type 
                              })}
                              disabled={generateDocumentMutation.isPending}
                              className="flex items-center justify-center gap-1 text-xs sm:text-sm"
                            >
                              <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                              <span className="hidden xs:inline">Download</span>
                            </Button>
                            {document.id.startsWith('doc-') && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => deleteDocumentMutation.mutate(document.id)}
                                disabled={deleteDocumentMutation.isPending}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center gap-1 text-xs sm:text-sm"
                              >
                                <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                                <span className="hidden xs:inline">Delete</span>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="templates" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {DOCUMENT_TEMPLATES.map((template) => (
                <Card key={template.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
                      <span className="truncate">{template.name}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{template.description}</p>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-700 dark:text-gray-400">Required Fields:</p>
                      <div className="flex flex-wrap gap-1">
                        {template.fields.slice(0, 4).map((field) => (
                          <Badge key={field} variant="default" className="text-xs">
                            {field.replace('_', ' ')}
                          </Badge>
                        ))}
                        {template.fields.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{template.fields.length - 4} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button 
                      className="w-full" 
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedTemplate(template.id);
                        setShowCreateDocument(true);
                      }}
                    >
                      Use Template
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}