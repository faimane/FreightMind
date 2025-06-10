import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Search, 
  Users, 
  MapPin, 
  Phone, 
  Mail, 
  Building, 
  Upload, 
  Download, 
  Filter,
  Grid,
  List,
  Eye,
  Edit,
  Trash2,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Package,
  DollarSign
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface Customer {
  id: number;
  customerId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  country?: string;
  company?: string;
  contactPerson?: string;
  shipmentCount?: number;
  totalValue?: number;
  status: 'active' | 'inactive';
  createdAt: Date;
}

interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  company: string;
  contactPerson: string;
}

interface ImportResult {
  success: number;
  errors: Array<{ row: number; error: string; data?: any }>;
  total: number;
}

export function CustomersPageModern() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  
  const itemsPerPage = 12;
  
  const [formData, setFormData] = useState<CustomerFormData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    company: '',
    contactPerson: ''
  });

  // Fetch customers
  const { data: customersResponse, isLoading } = useQuery({
    queryKey: ['/api/customers'],
    queryFn: () => apiRequest('GET', '/api/customers').then(res => res.json()),
  });

  const customers = customersResponse?.data || [];

  // Create customer mutation
  const createCustomerMutation = useMutation({
    mutationFn: (customerData: CustomerFormData) => 
      apiRequest('POST', '/api/customers', customerData),
    onSuccess: () => {
      toast({
        title: 'Customer Created',
        description: 'Customer has been successfully created',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      setShowCreateForm(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: 'Creation Failed',
        description: 'Failed to create customer',
        variant: 'destructive',
      });
    },
  });

  // Bulk import mutation
  const bulkImportMutation = useMutation({
    mutationFn: (customersData: CustomerFormData[]) => 
      apiRequest('POST', '/api/customers/bulk-import', { customers: customersData }),
    onSuccess: (response) => {
      const result = response as any;
      setImportResult(result);
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      toast({
        title: 'Import Completed',
        description: `${result?.success || 0} customers imported successfully`,
      });
      setIsImporting(false);
    },
    onError: (error) => {
      console.error('Import error:', error);
      toast({
        title: 'Import Failed',
        description: 'Failed to import customers',
        variant: 'destructive',
      });
      setIsImporting(false);
      setImportProgress(0);
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      country: '',
      company: '',
      contactPerson: ''
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCustomerMutation.mutate(formData);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset states
    setImportResult(null);
    setIsImporting(true);
    setImportProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (!jsonData || jsonData.length === 0) {
          toast({
            title: 'Empty File',
            description: 'The uploaded file contains no data',
            variant: 'destructive',
          });
          setIsImporting(false);
          return;
        }

        // Process and validate data
        const validCustomers: CustomerFormData[] = [];
        const errors: Array<{ row: number; error: string; data?: any }> = [];

        jsonData.forEach((row: any, index: number) => {
          const rowNumber = index + 2; // Excel row number (accounting for header)

          // Validate required fields
          if (!row['Name'] || !row['Email']) {
            errors.push({
              row: rowNumber,
              error: 'Missing required fields: Name and Email',
              data: row
            });
            return;
          }

          // Validate email format
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(row['Email'])) {
            errors.push({
              row: rowNumber,
              error: 'Invalid email format',
              data: row
            });
            return;
          }

          validCustomers.push({
            name: row['Name'] || '',
            email: row['Email'] || '',
            phone: row['Phone'] || '',
            address: row['Address'] || '',
            city: row['City'] || '',
            country: row['Country'] || '',
            company: row['Company'] || '',
            contactPerson: row['Contact Person'] || ''
          });

          // Update progress
          setImportProgress(((index + 1) / jsonData.length) * 50);
        });

        // Set preliminary results
        const preliminaryResult = {
          success: 0,
          errors,
          total: jsonData.length
        };
        setImportResult(preliminaryResult);

        if (validCustomers.length > 0) {
          // Submit valid customers
          setImportProgress(75);
          bulkImportMutation.mutate(validCustomers);
        } else {
          toast({
            title: 'No Valid Data',
            description: 'No valid customer records found in the file',
            variant: 'destructive',
          });
          setIsImporting(false);
          setImportProgress(0);
        }

      } catch (error) {
        console.error('File processing error:', error);
        toast({
          title: 'File Processing Error',
          description: 'Failed to process the uploaded file. Please check the file format.',
          variant: 'destructive',
        });
        setIsImporting(false);
        setImportProgress(0);
        setImportResult(null);
      }
    };

    reader.onerror = () => {
      toast({
        title: 'File Read Error',
        description: 'Failed to read the uploaded file',
        variant: 'destructive',
      });
      setIsImporting(false);
      setImportProgress(0);
    };

    reader.readAsArrayBuffer(file);
    
    // Clear the file input
    event.target.value = '';
  };

  const downloadTemplate = () => {
    const templateData = [
      {
        'Name': 'John Doe',
        'Email': 'john@example.com',
        'Phone': '+1234567890',
        'Address': '123 Main St',
        'City': 'New York',
        'Country': 'USA',
        'Company': 'ABC Corp',
        'Contact Person': 'Jane Smith'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
    XLSX.writeFile(workbook, 'customer_import_template.xlsx');
  };

  const exportCustomers = () => {
    const exportData = customers.map((customer: Customer) => ({
      'Customer ID': customer.customerId,
      'Name': customer.name,
      'Email': customer.email,
      'Phone': customer.phone,
      'Address': customer.address,
      'City': customer.city || '',
      'Country': customer.country || '',
      'Company': customer.company || '',
      'Contact Person': customer.contactPerson || '',
      'Status': customer.status,
      'Shipments': customer.shipmentCount || 0,
      'Total Value': customer.totalValue || 0,
      'Created': new Date(customer.createdAt).toLocaleDateString()
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
    XLSX.writeFile(workbook, `customers_export_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Filter customers
  const filteredCustomers = customers.filter((customer: Customer) => {
    const matchesSearch = customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         customer.customerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (customer.company || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    const matchesCity = cityFilter === 'all' || customer.city === cityFilter;

    return matchesSearch && matchesStatus && matchesCity;
  });

  // Get unique cities for filter
  const uniqueCities = Array.from(new Set(customers.map((c: Customer) => c.city).filter(Boolean)));

  // Pagination
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCustomers = filteredCustomers.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-4 lg:space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 truncate">Customer Management</h1>
          <p className="text-sm lg:text-base text-gray-600 mt-1">Manage your customer database with advanced tools</p>
          <div className="flex flex-wrap items-center gap-2 lg:gap-4 mt-2">
            <div className="flex items-center gap-2 text-xs lg:text-sm text-gray-500">
              <Users className="w-3 h-3 lg:w-4 lg:h-4" />
              <span>{customers.length} total customers</span>
            </div>
            <div className="flex items-center gap-2 text-xs lg:text-sm text-gray-500">
              <CheckCircle className="w-3 h-3 lg:w-4 lg:h-4" />
              <span>{customers.filter((c: Customer) => c.status === 'active').length} active</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={downloadTemplate}
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Template
          </Button>
          <Button
            variant="outline"
            onClick={exportCustomers}
            className="flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export
          </Button>
          <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Import
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Import Customers
                </DialogTitle>
                <DialogDescription>
                  Upload an Excel file to import multiple customers at once. Download the template first for the correct format.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                {/* Template Download Section */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <FileSpreadsheet className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-blue-900 mb-1">Excel Template</h4>
                      <p className="text-sm text-blue-700 mb-3">
                        Download the template to see the required columns and format
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={downloadTemplate}
                        className="border-blue-300 text-blue-700 hover:bg-blue-100"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download Template
                      </Button>
                    </div>
                  </div>
                </div>

                {/* File Upload Section */}
                <div className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isImporting 
                    ? 'border-blue-300 bg-blue-50' 
                    : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }`}>
                  {isImporting ? (
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                        <div className="animate-spin w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full"></div>
                      </div>
                      <div>
                        <p className="text-blue-900 font-medium">Processing your file...</p>
                        <p className="text-sm text-blue-600 mt-1">Please wait while we import your customers</p>
                      </div>
                      <div className="max-w-xs mx-auto">
                        <div className="flex justify-between text-sm text-blue-600 mb-1">
                          <span>Progress</span>
                          <span>{Math.round(importProgress)}%</span>
                        </div>
                        <Progress value={importProgress} className="h-2" />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Customer Data</h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Drag and drop your Excel file here, or click to browse
                      </p>
                      <p className="text-xs text-gray-500 mb-4">
                        Supported formats: .xlsx, .xls, .csv (Max 5MB)
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Choose File
                      </Button>
                    </div>
                  )}
                </div>

                {/* Results Section */}
                {importResult && !isImporting && (
                  <div className="space-y-4 border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <h4 className="font-medium text-gray-900 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      Import Results
                    </h4>
                    
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-white rounded-lg p-3 border">
                        <div className="text-2xl font-bold text-blue-600">{importResult.total}</div>
                        <div className="text-xs text-gray-600">Total Records</div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border">
                        <div className="text-2xl font-bold text-green-600">{importResult.success}</div>
                        <div className="text-xs text-gray-600">Imported</div>
                      </div>
                      <div className="bg-white rounded-lg p-3 border">
                        <div className="text-2xl font-bold text-red-600">{importResult.errors?.length || 0}</div>
                        <div className="text-xs text-gray-600">Errors</div>
                      </div>
                    </div>

                    {importResult.errors && importResult.errors.length > 0 && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-red-800 mb-3">
                          <AlertCircle className="w-4 h-4" />
                          <span className="font-medium">Import Errors</span>
                        </div>
                        <div className="max-h-32 overflow-y-auto">
                          {importResult.errors.map((error, index) => (
                            <div key={index} className="text-sm text-red-700 py-1 border-b border-red-200 last:border-b-0">
                              <span className="font-medium">Row {error.row}:</span> {error.error}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setImportResult(null);
                          setImportProgress(0);
                        }}
                        className="flex-1"
                      >
                        Import Another File
                      </Button>
                      <Button
                        onClick={() => setShowImportDialog(false)}
                        className="flex-1"
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={() => setShowCreateForm(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Customer
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4 lg:p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search customers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 text-sm lg:text-base"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[140px] text-sm">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value={cityFilter} onValueChange={setCityFilter}>
                <SelectTrigger className="w-full sm:w-[140px] text-sm">
                  <SelectValue placeholder="All Cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {uniqueCities.map((city) => (
                    <SelectItem key={String(city)} value={String(city)}>{String(city)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex border border-gray-300 rounded-md">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-r-none px-2 lg:px-3"
                >
                  <Grid className="w-3 h-3 lg:w-4 lg:h-4" />
                  <span className="ml-1 hidden sm:inline">Grid</span>
                </Button>
                <Button
                  variant={viewMode === 'table' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className="rounded-l-none"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customer List */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="animate-spin w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full"></div>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Customers</h3>
          <p className="text-gray-600">Please wait while we fetch your customer data...</p>
        </div>
      ) : filteredCustomers.length === 0 ? (
        <Card className="text-center py-16">
          <CardContent>
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Customers Found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || statusFilter !== 'all' || cityFilter !== 'all' 
                ? 'No customers match your current filters. Try adjusting your search criteria.'
                : 'Get started by adding your first customer or importing from Excel.'
              }
            </p>
            <div className="flex justify-center gap-2">
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Customer
              </Button>
              <Button variant="outline" onClick={() => setShowImportDialog(true)}>
                <Upload className="w-4 h-4 mr-2" />
                Import from Excel
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {paginatedCustomers.map((customer: Customer) => (
            <Card key={customer.id} className="group hover:shadow-xl hover:shadow-blue-100/50 transition-all duration-300 border-l-4 border-l-blue-500 hover:border-l-blue-600 bg-gradient-to-br from-white to-gray-50/30">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                      {customer.name}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1 font-medium">{customer.customerId}</p>
                  </div>
                  <Badge 
                    variant={customer.status === 'active' ? 'default' : 'secondary'}
                    className={customer.status === 'active' 
                      ? 'bg-green-100 text-green-800 border-green-200 shadow-sm' 
                      : 'bg-gray-100 text-gray-600 border-gray-200'
                    }
                  >
                    {customer.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <div className="space-y-2">
                  {customer.company && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Building className="w-4 h-4 mr-2 text-purple-500 flex-shrink-0" />
                      <span className="truncate">{customer.company}</span>
                    </div>
                  )}
                  {customer.contactPerson && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0" />
                      <span className="truncate">{customer.contactPerson}</span>
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-2 text-blue-500 flex-shrink-0" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                  {customer.phone && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="w-4 h-4 mr-2 text-green-500 flex-shrink-0" />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                  {customer.address && (
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2 text-red-500 flex-shrink-0" />
                      <span className="truncate">{customer.address}</span>
                    </div>
                  )}
                </div>
                
                <div className="border-t border-gray-100 pt-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center p-2 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Package className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="text-lg font-semibold text-blue-700">
                        {customer.shipmentCount || 0}
                      </div>
                      <div className="text-xs text-blue-600">Shipments</div>
                    </div>
                    <div className="text-center p-2 bg-green-50 rounded-lg">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <DollarSign className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="text-lg font-semibold text-green-700">
                        ${customer.totalValue ? customer.totalValue.toLocaleString() : '0'}
                      </div>
                      <div className="text-xs text-green-600">Total Value</div>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-gray-400 text-center border-t border-gray-100 pt-2">
                  Added {new Date(customer.createdAt).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Activity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedCustomers.map((customer: Customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                          <div className="text-sm text-gray-500">{customer.customerId}</div>
                          {customer.company && (
                            <div className="text-sm text-gray-500">{customer.company}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm text-gray-900">{customer.email}</div>
                          {customer.phone && (
                            <div className="text-sm text-gray-500">{customer.phone}</div>
                          )}
                          {customer.contactPerson && (
                            <div className="text-sm text-gray-500">{customer.contactPerson}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{customer.address}</div>
                        {customer.city && (
                          <div className="text-sm text-gray-500">{customer.city}, {customer.country}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{customer.shipmentCount || 0} shipments</div>
                        {customer.totalValue && (
                          <div className="text-sm text-gray-500">${customer.totalValue.toLocaleString()}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={customer.status === 'active' ? 'default' : 'secondary'}>
                          {customer.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Create Customer Dialog */}
      <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add New Customer</DialogTitle>
            <DialogDescription>
              Create a new customer profile
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="contactPerson">Contact Person</Label>
                <Input
                  id="contactPerson"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createCustomerMutation.isPending}>
                {createCustomerMutation.isPending ? 'Creating...' : 'Create Customer'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}