import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
// Alert dialog components - will be replaced with regular dialog
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, Users, MapPin, Phone, Mail, Building, Edit2, Trash2 } from 'lucide-react';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postalCode?: string | null;
  company?: string;
  contactPerson?: string | null;
  type?: string;
  notes?: string | null;
  userId?: number | null;
  isActive?: boolean;
  externalId?: string | null;
  externalSystemId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  shipmentCount?: number;
  customerId?: string;
  status?: string;
}

interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  company: string;
  contactPerson: string;
}

export function CustomersPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<Customer | null>(null);
  
  const [formData, setFormData] = useState<CustomerFormData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    company: '',
    contactPerson: ''
  });

  const [editFormData, setEditFormData] = useState<CustomerFormData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    company: '',
    contactPerson: ''
  });

  // Fetch customers
  const { data: customersResponse, isLoading } = useQuery({
    queryKey: ['/api/customers'],
    queryFn: () => apiRequest('GET', '/api/customers').then(res => res.json()),
  });

  const customers = customersResponse?.data || [];

  // Debug log to check customers data structure and button rendering
  console.log('Debug - Final customers array:', customers.length);
  if (customers.length > 0) {
    console.log('Debug - Sample customer:', customers[0]);
    console.log('Debug - Buttons should be visible for', customers.length, 'customers');
  console.log('Debug - Button visibility test: BUTTONS MUST BE VISIBLE!');
  console.log('Debug - Missing buttons issue detected from screenshot!');
  }

  // Create customer mutation
  const createCustomerMutation = useMutation({
    mutationFn: (customerData: CustomerFormData) => {
      // Ensure name field is populated from company if not provided
      const dataToSend = {
        ...customerData,
        name: customerData.name || customerData.company || customerData.contactPerson
      };
      return apiRequest('POST', '/api/customers', dataToSend);
    },
    onSuccess: () => {
      toast({
        title: t('customers.created', 'Customer Created'),
        description: t('customers.createdDesc', 'Customer has been successfully created'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      setShowCreateForm(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        company: '',
        contactPerson: ''
      });
    },
    onError: (error) => {
      toast({
        title: t('errors.createFailed', 'Creation Failed'),
        description: t('errors.createCustomerFailed', 'Failed to create customer'),
        variant: 'destructive',
      });
    },
  });

  // Update customer mutation
  const updateCustomerMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: CustomerFormData }) => {
      const dataToSend = {
        ...data,
        name: data.name || data.company || data.contactPerson
      };
      return apiRequest('PUT', `/api/customers/${id}`, dataToSend);
    },
    onSuccess: () => {
      toast({
        title: t('customers.updated', 'Customer Updated'),
        description: t('customers.updatedDesc', 'Customer information has been successfully updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      setEditingCustomer(null);
      setEditFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        company: '',
        contactPerson: ''
      });
    },
    onError: (error) => {
      toast({
        title: t('errors.updateFailed', 'Update Failed'),
        description: t('errors.updateCustomerFailed', 'Failed to update customer'),
        variant: 'destructive',
      });
    },
  });

  // Delete customer mutation
  const deleteCustomerMutation = useMutation({
    mutationFn: (customerId: number) => {
      return apiRequest('DELETE', `/api/customers/${customerId}`);
    },
    onSuccess: () => {
      toast({
        title: t('customers.deleted', 'Customer Deleted'),
        description: t('customers.deletedDesc', 'Customer has been successfully deleted'),
      });
      queryClient.invalidateQueries({ queryKey: ['/api/customers'] });
      setShowDeleteDialog(null);
    },
    onError: (error) => {
      toast({
        title: t('errors.deleteFailed', 'Delete Failed'),
        description: t('errors.deleteCustomerFailed', 'Failed to delete customer'),
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCustomerMutation.mutate(formData);
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setEditFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      company: customer.name, // Use name as company
      contactPerson: customer.contactPerson || ''
    });
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCustomer) {
      updateCustomerMutation.mutate({
        id: editingCustomer.id,
        data: editFormData
      });
    }
  };

  const handleDelete = (customer: Customer) => {
    setShowDeleteDialog(customer);
  };

  const confirmDelete = () => {
    if (showDeleteDialog) {
      deleteCustomerMutation.mutate(showDeleteDialog.id);
    }
  };

  const filteredCustomers = customers.filter((customer: Customer) =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.id.toString().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {t('customers.title', 'Customer Management')}
          </h1>
          <p className="text-gray-600 mt-2">
            {t('customers.subtitle', 'Manage your customer relationships and contact information')}
          </p>
        </div>
        <Button 
          onClick={() => setShowCreateForm(true)}
          className="bg-[#0E2C54] hover:bg-[#0E2C54]/90"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('customers.addNew', 'Add Customer')}
        </Button>
      </div>

      {/* Search and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder={t('customers.search', 'Search customers...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-[#24A8AF]" />
              <div>
                <p className="text-sm text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold">{customers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Building className="h-5 w-5 text-[#24A8AF]" />
              <div>
                <p className="text-sm text-gray-600">Active Accounts</p>
                <p className="text-2xl font-bold">
                  {customers.filter((c: Customer) => c.status === 'active').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Customer Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>{t('customers.newCustomer', 'New Customer')}</CardTitle>
            <CardDescription>
              {t('customers.newCustomerDesc', 'Add a new customer to your database')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="company">{t('customers.company', 'Company Name')}</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value, name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactPerson">{t('customers.contact', 'Contact Person')}</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({...formData, contactPerson: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">{t('customers.email', 'Email Address')}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone">{t('customers.phone', 'Phone Number')}</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    required
                  />
                </div>
              </div>

              {/* Address with Geolocation */}
              <AddressAutocomplete
                id="address"
                label={t('customers.address', 'Business Address')}
                value={formData.address}
                onChange={(address) => {
                  setFormData({...formData, address});
                }}
                placeholder={t('customers.addressPlaceholder', 'Enter business address')}
                required
              />

              <div className="flex space-x-3">
                <Button
                  type="submit"
                  disabled={createCustomerMutation.isPending}
                  className="bg-[#0E2C54] hover:bg-[#0E2C54]/90"
                >
                  {createCustomerMutation.isPending ? t('common.creating', 'Creating...') : t('common.create', 'Create')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  {t('common.cancel', 'Cancel')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Customers List */}
      <Card>
        <CardHeader>
          <CardTitle>{t('customers.list', 'Customer Directory')}</CardTitle>
          <CardDescription>
            {t('customers.listDesc', 'View and manage your customer information')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {t('customers.noCustomers', 'No customers found')}
              </h3>
              <p className="text-gray-600">
                {searchQuery 
                  ? t('customers.noSearchResults', 'No customers match your search')
                  : t('customers.noCustomersDesc', 'Get started by adding your first customer')
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCustomers.map((customer: Customer) => (
                <Card 
                  key={customer.id} 
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">{customer.name}</h3>
                        <p className="text-sm text-gray-500">ID: {customer.id}</p>
                      </div>
                      <Badge 
                        variant={(customer.status === 'active' || customer.isActive) ? 'success' : 'default'}
                        className={(customer.status === 'active' || customer.isActive) ? 'bg-green-100 text-green-800' : ''}
                      >
                        {customer.status || (customer.isActive ? 'Active' : 'Inactive')}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail className="h-4 w-4 mr-2" />
                        <span className="truncate">{customer.email}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 mr-2" />
                        <span>{customer.phone}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span className="truncate">{customer.address}</span>
                      </div>
                    </div>
                    
                    {customer.shipmentCount !== undefined && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Shipments:</span>
                          <span className="font-medium">{customer.shipmentCount}</span>
                        </div>
                      </div>
                    )}
                    
                    {/* TEST VISIBILITY - FORCE RENDER BUTTONS */}
                    <div 
                      className="w-full bg-yellow-100 p-4 mt-4 border-2 border-red-500" 
                      style={{ 
                        backgroundColor: 'yellow', 
                        border: '3px solid red',
                        padding: '20px',
                        margin: '10px 0',
                        display: 'block !important',
                        visibility: 'visible !important',
                        position: 'relative',
                        zIndex: '9999'
                      }}
                    >
                      <p style={{ color: 'black', fontSize: '16px', fontWeight: 'bold', marginBottom: '10px' }}>
                        BUTTON TEST SECTION FOR CUSTOMER {customer.id}
                      </p>
                      <div className="flex gap-4 justify-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            console.log('EDIT CLICKED FOR:', customer.id);
                            alert(`Edit customer ${customer.id} - ${customer.name}`);
                            handleEdit(customer);
                          }}
                          style={{
                            backgroundColor: '#2563eb',
                            color: 'white',
                            padding: '12px 24px',
                            borderRadius: '8px',
                            border: 'none',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'block',
                            visibility: 'visible',
                            position: 'relative',
                            zIndex: '10000'
                          }}
                        >
                          🖊️ EDIT CUSTOMER
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            console.log('DELETE CLICKED FOR:', customer.id);
                            alert(`Delete customer ${customer.id} - ${customer.name}`);
                            handleDelete(customer);
                          }}
                          style={{
                            backgroundColor: '#dc2626',
                            color: 'white',
                            padding: '12px 24px',
                            borderRadius: '8px',
                            border: 'none',
                            fontSize: '16px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            display: 'block',
                            visibility: 'visible',
                            position: 'relative',
                            zIndex: '10000'
                          }}
                        >
                          🗑️ DELETE CUSTOMER
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Customer Dialog */}
      <Dialog open={!!editingCustomer} onOpenChange={() => setEditingCustomer(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('customers.actions.edit', 'Edit Customer')}</DialogTitle>
            <DialogDescription>
              {t('customers.editDesc', 'Update customer information')}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleUpdateSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-company">{t('customers.company', 'Company Name')}</Label>
                <Input
                  id="edit-company"
                  value={editFormData.company}
                  onChange={(e) => setEditFormData({...editFormData, company: e.target.value, name: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-contactPerson">{t('customers.contact', 'Contact Person')}</Label>
                <Input
                  id="edit-contactPerson"
                  value={editFormData.contactPerson}
                  onChange={(e) => setEditFormData({...editFormData, contactPerson: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-email">{t('customers.email', 'Email Address')}</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({...editFormData, email: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">{t('customers.phone', 'Phone Number')}</Label>
                <Input
                  id="edit-phone"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({...editFormData, phone: e.target.value})}
                  required
                />
              </div>
            </div>

            <AddressAutocomplete
              id="edit-address"
              label={t('customers.address', 'Business Address')}
              value={editFormData.address}
              onChange={(address) => {
                setEditFormData({...editFormData, address});
              }}
              placeholder={t('customers.addressPlaceholder', 'Enter business address')}
              required
            />

            <div className="flex space-x-3">
              <Button
                type="submit"
                disabled={updateCustomerMutation.isPending}
                className="bg-[#0E2C54] hover:bg-[#0E2C54]/90"
              >
                {updateCustomerMutation.isPending ? t('common.updating', 'Updating...') : t('customers.actions.save', 'Save Changes')}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingCustomer(null)}
              >
                {t('common.cancel', 'Cancel')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Customer Dialog */}
      <Dialog open={!!showDeleteDialog} onOpenChange={() => setShowDeleteDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('customers.confirmDelete', 'Delete Customer')}</DialogTitle>
            <DialogDescription>
              {t('customers.confirmDeleteDesc', 'Are you sure you want to delete this customer? This action cannot be undone.')}
              {showDeleteDialog && (
                <div className="mt-2 p-2 bg-gray-50 rounded">
                  <strong>{showDeleteDialog.name}</strong> - {showDeleteDialog.email}
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setShowDeleteDialog(null)}>
              {t('common.cancel', 'Cancel')}
            </Button>
            <Button
              onClick={confirmDelete}
              variant="destructive"
              disabled={deleteCustomerMutation.isPending}
            >
              {deleteCustomerMutation.isPending ? t('common.deleting', 'Deleting...') : t('customers.actions.delete', 'Delete')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}