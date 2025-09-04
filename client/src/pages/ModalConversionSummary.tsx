import React, { useState } from 'react';
import { Package, Plus, Edit, Trash2, Upload, Download, Settings, Bell, User, ChevronRight } from 'lucide-react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EnhancedModal, EnhancedDialog } from '@/components/ui/enhanced-modal';
import { 
  EnhancedForm, 
  EnhancedFormField, 
  EnhancedInput, 
  EnhancedSelect, 
  EnhancedTextarea, 
  EnhancedButton 
} from '@/components/ui/enhanced-form';

const ModalConversionSummary: React.FC = () => {
  const [showEnhancedModal, setShowEnhancedModal] = useState(false);
  const [showEnhancedDialog, setShowEnhancedDialog] = useState(false);
  const [showQuickShipModal, setShowQuickShipModal] = useState(false);

  const conversionHighlights = [
    {
      component: 'Card Components',
      before: 'rounded-lg corners, basic shadows',
      after: 'rounded-xl corners, enhanced shadows, dark mode support',
      status: '✅ Complete'
    },
    {
      component: 'Dialog Components',
      before: 'Standard border, basic styling',
      after: 'rounded-xl corners, dark backgrounds, enhanced shadows',
      status: '✅ Complete'
    },
    {
      component: 'Input Components',
      before: 'Basic focus states',
      after: 'Glowing focus effects, neon-primary ring, rounded-xl',
      status: '✅ Complete'
    },
    {
      component: 'Button Components',
      before: 'Standard hover effects',
      after: 'Gradient backgrounds, glow effects, transform animations',
      status: '✅ Complete'
    },
    {
      component: 'Textarea Components',
      before: 'Basic border styling',
      after: 'Glowing focus states, rounded-xl corners, enhanced shadows',
      status: '✅ Complete'
    },
    {
      component: 'Form Components',
      before: 'Separate form styling',
      after: 'Enhanced unified form system with glassmorphism',
      status: '✅ Complete'
    }
  ];

  const pageConversions = [
    {
      page: 'ImprovedShipmentPage',
      modals: ['Quick Ship Form', 'Edit Shipment Modal', 'Tracking Details'],
      status: '🔄 In Progress'
    },
    {
      page: 'WarehouseManagementPage',
      modals: ['Add Warehouse', 'Edit Item', 'Import/Export Modals'],
      status: '🔄 In Progress'
    },
    {
      page: 'FleetManagementPage',
      modals: ['Add Vehicle', 'Driver Assignment', 'Maintenance Schedule'],
      status: '🔄 In Progress'
    },
    {
      page: 'BillingPage',
      modals: ['Payment Methods', 'Invoice Details', 'Subscription Plans'],
      status: '✅ Complete'
    },
    {
      page: 'CustomerPage',
      modals: ['Add Customer', 'Edit Customer', 'Customer Details'],
      status: '🔄 Pending'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      {/* Navigation Header */}
      <div className="border-b border-gray-700 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Package className="h-8 w-8 text-neon-primary" />
              <h1 className="text-2xl font-bold">FreightMind Modal Conversion</h1>
            </div>
            <nav className="flex items-center gap-6">
              <Link href="/dashboard" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
                Dashboard <ChevronRight className="h-4 w-4" />
              </Link>
              <Link href="/ui-modernization" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
                UI Overview <ChevronRight className="h-4 w-4" />
              </Link>
            </nav>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Header Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Settings className="h-6 w-6 text-neon-primary" />
              Modal & Form Conversion Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Comprehensive conversion of all modals and forms throughout FreightMind to use rounded-xl corners, 
              dark backgrounds (dark:bg-gray-900), and glowing inputs/buttons with enhanced visual effects.
            </p>
            
            {/* Demo Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button onClick={() => setShowEnhancedModal(true)} className="rounded-xl">
                Show Enhanced Modal Demo
              </Button>
              <Button onClick={() => setShowEnhancedDialog(true)} variant="outline" className="rounded-xl">
                Show Enhanced Dialog Demo
              </Button>
              <Button onClick={() => setShowQuickShipModal(true)} className="rounded-xl bg-gradient-to-r from-neon-primary to-neon-accent">
                Quick Ship Demo
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Component Conversion Status */}
        <Card>
          <CardHeader>
            <CardTitle>Core Component Conversions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {conversionHighlights.map((item, index) => (
                <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{item.component}</h3>
                    <span className="text-sm">{item.status}</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-red-600 font-medium">Before:</span>
                      <p className="text-gray-600 dark:text-gray-400">{item.before}</p>
                    </div>
                    <div>
                      <span className="text-green-600 font-medium">After:</span>
                      <p className="text-gray-600 dark:text-gray-400">{item.after}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Page Conversion Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Page-Level Modal Conversions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {pageConversions.map((page, index) => (
                <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{page.page}</h3>
                    <span className="text-sm">{page.status}</span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Modals to Convert:</p>
                    <ul className="text-sm space-y-1">
                      {page.modals.map((modal, modalIndex) => (
                        <li key={modalIndex} className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-neon-primary rounded-full"></div>
                          {modal}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Style Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Enhanced Styling Guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Modal Standards</h3>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">rounded-xl</code> corners for all modals</li>
                  <li>• <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">dark:bg-gray-900</code> background</li>
                  <li>• Enhanced shadow effects with <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">shadow-2xl</code></li>
                  <li>• Backdrop blur with <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">backdrop-blur-sm</code></li>
                </ul>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Input/Button Effects</h3>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Glowing focus states with <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">focus:ring-neon-primary</code></li>
                  <li>• Gradient button backgrounds for primary actions</li>
                  <li>• Transform animations on hover</li>
                  <li>• Enhanced shadow effects for depth</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demo Components Section */}
        <Card>
          <CardHeader>
            <CardTitle>Live Component Demos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              {/* Enhanced Form Demo */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Enhanced Form Components</h3>
                <EnhancedForm title="Sample Form" description="Demonstrating enhanced styling">
                  <EnhancedFormField label="Company Name" required>
                    <EnhancedInput placeholder="Enter company name" />
                  </EnhancedFormField>
                  
                  <EnhancedFormField label="Service Type">
                    <EnhancedSelect placeholder="Select service type">
                      <SelectItem value="standard">Standard Shipping</SelectItem>
                      <SelectItem value="express">Express Delivery</SelectItem>
                      <SelectItem value="overnight">Overnight</SelectItem>
                    </EnhancedSelect>
                  </EnhancedFormField>
                  
                  <EnhancedFormField label="Special Instructions">
                    <EnhancedTextarea placeholder="Enter any special handling instructions..." />
                  </EnhancedFormField>
                  
                  <div className="flex gap-3">
                    <EnhancedButton variant="primary">Submit</EnhancedButton>
                    <EnhancedButton variant="secondary">Cancel</EnhancedButton>
                  </div>
                </EnhancedForm>
              </div>

              {/* Standard Components for Comparison */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Updated Standard Components</h3>
                <Card>
                  <CardHeader>
                    <CardTitle>Standard Form (Updated)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email Address</label>
                      <Input placeholder="Enter email address" />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Priority Level</label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low Priority</SelectItem>
                          <SelectItem value="medium">Medium Priority</SelectItem>
                          <SelectItem value="high">High Priority</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Description</label>
                      <Textarea placeholder="Enter description..." />
                    </div>
                    
                    <div className="flex gap-3">
                      <Button>Save Changes</Button>
                      <Button variant="outline">Cancel</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Modal Demo */}
      <EnhancedModal
        isOpen={showEnhancedModal}
        onClose={() => setShowEnhancedModal(false)}
        title="Enhanced Modal Demo"
        size="lg"
      >
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400">
            This modal demonstrates the enhanced styling with rounded-xl corners, dark background, 
            and glassmorphism effects.
          </p>
          
          <EnhancedForm title="Shipment Details" description="Enter shipment information">
            <div className="grid md:grid-cols-2 gap-4">
              <EnhancedFormField label="Origin" required>
                <EnhancedInput placeholder="Origin location" />
              </EnhancedFormField>
              
              <EnhancedFormField label="Destination" required>
                <EnhancedInput placeholder="Destination location" />
              </EnhancedFormField>
            </div>
            
            <EnhancedFormField label="Package Type">
              <EnhancedSelect placeholder="Select package type">
                <SelectItem value="documents">Documents</SelectItem>
                <SelectItem value="package">Package</SelectItem>
                <SelectItem value="freight">Freight</SelectItem>
              </EnhancedSelect>
            </EnhancedFormField>
            
            <EnhancedFormField label="Special Instructions">
              <EnhancedTextarea placeholder="Enter any special handling requirements..." />
            </EnhancedFormField>
            
            <div className="flex justify-end gap-3">
              <EnhancedButton variant="secondary" onClick={() => setShowEnhancedModal(false)}>
                Cancel
              </EnhancedButton>
              <EnhancedButton variant="primary">
                Create Shipment
              </EnhancedButton>
            </div>
          </EnhancedForm>
        </div>
      </EnhancedModal>

      {/* Enhanced Dialog Demo */}
      <EnhancedDialog
        isOpen={showEnhancedDialog}
        onClose={() => setShowEnhancedDialog(false)}
        title="Confirm Action"
        description="Are you sure you want to proceed with this action?"
        actions={
          <>
            <EnhancedButton variant="secondary" onClick={() => setShowEnhancedDialog(false)}>
              Cancel
            </EnhancedButton>
            <EnhancedButton variant="danger" onClick={() => setShowEnhancedDialog(false)}>
              Confirm
            </EnhancedButton>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">
          This action cannot be undone. Please confirm that you want to proceed.
        </p>
      </EnhancedDialog>

      {/* Quick Ship Modal Demo */}
      <Dialog open={showQuickShipModal} onOpenChange={setShowQuickShipModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Quick Ship - Enhanced Demo</DialogTitle>
            <DialogDescription>
              Create a new shipment with the enhanced form styling
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Origin</label>
                <Input placeholder="Enter origin address" />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Destination</label>
                <Input placeholder="Enter destination address" />
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Weight (lbs)</label>
                <Input type="number" placeholder="0.0" />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Service Type</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ground">Ground</SelectItem>
                    <SelectItem value="air">Air</SelectItem>
                    <SelectItem value="express">Express</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Special Instructions</label>
              <Textarea placeholder="Enter any special handling instructions..." />
            </div>
            
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowQuickShipModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => setShowQuickShipModal(false)}>
                Create Shipment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ModalConversionSummary;