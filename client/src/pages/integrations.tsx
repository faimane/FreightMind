import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import { useLanguage } from "@/lib/language-context";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, 
  Package, 
  Users, 
  Plus, 
  Check, 
  ClipboardList, 
  Settings, 
  RefreshCw, 
  AlertCircle,
  ExternalLink,
  Truck,
  Boxes,
  BarChart
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Define integration system types for UI
interface IntegrationSystem {
  id: number;
  name: string;
  description: string;
  type: string;
  apiBaseUrl: string;
  logo?: string;
  active: boolean;
}

interface IntegrationCredential {
  id: number;
  name: string;
  systemId: number;
  userId: number;
  apiKey: string;
  subdomain?: string;
  customEndpoint?: string;
  active: boolean;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
  system: IntegrationSystem;
}

// Define LMS systems
const lmsSystems = [
  {
    id: 1,
    name: "FleetOps",
    description: "Comprehensive fleet management and logistics tracking solution",
    logo: "fleet-ops.png",
    features: ["Real-time fleet tracking", "Automated dispatching", "Driver mobile app", "Route optimization"]
  },
  {
    id: 2,
    name: "Samsara",
    description: "Connected operations cloud for physical operations",
    logo: "samsara.png",
    features: ["GPS fleet tracking", "Driver safety", "Compliance management", "Vehicle diagnostics"]
  },
  {
    id: 3,
    name: "Onfleet",
    description: "Last-mile delivery management software",
    logo: "onfleet.png",
    features: ["Dispatch optimization", "Real-time driver tracking", "Proof of delivery", "Automated customer notifications"]
  },
  {
    id: 4,
    name: "OpenTMS",
    description: "Open-source transportation management system",
    logo: "opentms.png",
    features: ["Shipment planning", "Carrier selection", "Load optimization", "Document management"]
  },
  {
    id: 5,
    name: "Odoo",
    description: "Open-source business management suite with logistics modules",
    logo: "odoo.png",
    features: ["Inventory management", "Purchase management", "Shipping management", "Dropshipping"]
  }
];

// Define data types available from external systems
interface ExternalDataType {
  id: string;
  name: string;
  description: string;
  source: string;
  fields: Array<{
    name: string;
    type: string;
    description: string;
    sample?: string;
  }>;
}

// Sample external data types
const externalDataTypes: Record<string, ExternalDataType[]> = {
  customers: [
    {
      id: "crm-customers",
      name: "Customer Records",
      description: "Customer contact and account information from CRM",
      source: "CRM",
      fields: [
        { name: "id", type: "string", description: "Unique customer identifier" },
        { name: "name", type: "string", description: "Customer's full name", sample: "John Smith" },
        { name: "email", type: "string", description: "Primary email address", sample: "john@example.com" },
        { name: "phone", type: "string", description: "Primary phone number", sample: "+1 (555) 123-4567" },
        { name: "company", type: "string", description: "Company name", sample: "Acme Inc." },
        { name: "address", type: "object", description: "Physical address" },
        { name: "tags", type: "array", description: "Customer categorization tags" },
        { name: "accountValue", type: "number", description: "Total account value", sample: "$12,450" }
      ]
    }
  ],
  shipments: [
    {
      id: "lms-shipments",
      name: "External Shipments",
      description: "Shipment records from logistics management system",
      source: "LMS",
      fields: [
        { name: "id", type: "string", description: "Unique shipment identifier" },
        { name: "trackingNumber", type: "string", description: "External tracking number", sample: "LMS-12345" },
        { name: "origin", type: "string", description: "Shipment origin", sample: "Los Angeles, CA" },
        { name: "destination", type: "string", description: "Shipment destination", sample: "New York, NY" },
        { name: "status", type: "string", description: "Current shipment status", sample: "In Transit" },
        { name: "carrier", type: "string", description: "Carrier name", sample: "FastExpress" },
        { name: "weight", type: "number", description: "Weight in kg", sample: "12.5 kg" },
        { name: "dimensions", type: "string", description: "Package dimensions", sample: "30x40x50 cm" }
      ]
    }
  ],
  vehicles: [
    {
      id: "lms-vehicles",
      name: "External Fleet",
      description: "Vehicle and fleet information from logistics system",
      source: "LMS",
      fields: [
        { name: "id", type: "string", description: "Unique vehicle identifier" },
        { name: "type", type: "string", description: "Vehicle type", sample: "Truck" },
        { name: "model", type: "string", description: "Vehicle model", sample: "Volvo FH16" },
        { name: "licensePlate", type: "string", description: "License plate number", sample: "XYZ-1234" },
        { name: "capacity", type: "number", description: "Load capacity in tons", sample: "28 tons" },
        { name: "status", type: "string", description: "Current status", sample: "Available" },
        { name: "currentLocation", type: "object", description: "Current location coordinates" },
        { name: "maintenanceStatus", type: "string", description: "Maintenance status", sample: "Good condition" }
      ]
    }
  ],
  routes: [
    {
      id: "lms-routes",
      name: "Delivery Routes",
      description: "Optimized delivery routes from logistics system",
      source: "LMS",
      fields: [
        { name: "id", type: "string", description: "Unique route identifier" },
        { name: "name", type: "string", description: "Route name", sample: "LA to Seattle" },
        { name: "stops", type: "array", description: "List of delivery stops" },
        { name: "distance", type: "number", description: "Total distance", sample: "1243 miles" },
        { name: "estimatedTime", type: "string", description: "Estimated travel time", sample: "14 hours" },
        { name: "vehicleType", type: "string", description: "Recommended vehicle type", sample: "Semi-truck" },
        { name: "optimizationFactor", type: "string", description: "Route optimization method", sample: "Fuel efficiency" }
      ]
    }
  ]
};

// Define CRM systems
const crmSystems = [
  {
    id: 6,
    name: "HubSpot CRM",
    description: "Full-featured CRM platform with marketing, sales, and service hubs",
    logo: "hubspot.png",
    features: ["Contact management", "Deal tracking", "Marketing automation", "Customer service tools"]
  },
  {
    id: 7,
    name: "Salesforce",
    description: "Leading cloud-based CRM software for businesses of all sizes",
    logo: "salesforce.png",
    features: ["Contact and account management", "Opportunity tracking", "Sales forecasting", "Analytics dashboard"]
  },
  {
    id: 8,
    name: "Zoho CRM",
    description: "Web-based CRM designed to attract, retain, and satisfy customers",
    logo: "zoho.png",
    features: ["Lead management", "Process management", "Workflow automation", "Analytics and reporting"]
  },
  {
    id: 9,
    name: "Pipedrive",
    description: "Sales CRM and pipeline management software",
    logo: "pipedrive.png",
    features: ["Visual sales pipeline", "Email integration", "Sales reporting", "Activity reminders"]
  }
];

export default function IntegrationsPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("systems");
  const [activeSystemsTab, setActiveSystemsTab] = useState("lms");
  const [selectedSystem, setSelectedSystem] = useState<any>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  // External data management states
  const [externalDataSource, setExternalDataSource] = useState<string>(""); 
  const [externalDataFilters, setExternalDataFilters] = useState<string[]>([]);
  const [selectedDataItems, setSelectedDataItems] = useState<string[]>([]);
  const [externalDataTab, setExternalDataTab] = useState<string>("customers");
  const [isSyncingData, setIsSyncingData] = useState<boolean>(false);
  const [externalData, setExternalData] = useState<any[]>([]);
  
  // Effect to load initial data when tab changes
  useEffect(() => {
    if (activeTab === 'external-data' && externalData.length === 0) {
      fetchExternalData(externalDataTab, '')
        .then(data => setExternalData(data));
    }
  }, [activeTab, externalDataTab]);

  // Fetch integration systems
  const { 
    data: systems,
    isLoading: systemsLoading
  } = useQuery<IntegrationSystem[]>({
    queryKey: ['/api/integrations/systems'],
    retry: 1
  });

  // Fetch integration credentials
  const { 
    data: credentials,
    isLoading: credentialsLoading
  } = useQuery<IntegrationCredential[]>({
    queryKey: ['/api/integrations/credentials'],
    retry: 1
  });

  // Sample external data that would be fetched from the API
  const externalDataSamples: Record<string, any[]> = {
    customers: [
      { 
        id: "cust-001", 
        name: "Acme Logistics", 
        email: "contact@acmelogistics.com", 
        phone: "+1 (555) 123-4567",
        company: "Acme Logistics Inc.",
        address: {
          street: "123 Main St",
          city: "Los Angeles",
          state: "CA",
          zip: "90001",
          country: "USA"
        },
        tags: ["Enterprise", "Frequent", "High Value"],
        accountValue: 154750
      },
      { 
        id: "cust-002", 
        name: "GlobalTrans Shipping", 
        email: "info@globaltrans.com", 
        phone: "+1 (555) 987-6543",
        company: "GlobalTrans International",
        address: {
          street: "456 Port Ave",
          city: "Miami",
          state: "FL",
          zip: "33101",
          country: "USA"
        },
        tags: ["International", "Bulk Shipping"],
        accountValue: 298350
      },
      { 
        id: "cust-003", 
        name: "RapidShip Express", 
        email: "support@rapidship.com", 
        phone: "+1 (555) 456-7890",
        company: "RapidShip Express Co.",
        address: {
          street: "789 Fast Lane",
          city: "Chicago",
          state: "IL",
          zip: "60601",
          country: "USA"
        },
        tags: ["Express", "Same-Day", "Priority"],
        accountValue: 87620
      }
    ],
    shipments: [
      {
        id: "ship-001",
        trackingNumber: "LMS-12345",
        origin: "Los Angeles, CA",
        destination: "New York, NY",
        status: "In Transit",
        carrier: "FastExpress",
        weight: 235.5,
        dimensions: "120x90x85 cm"
      },
      {
        id: "ship-002",
        trackingNumber: "LMS-67890",
        origin: "Seattle, WA",
        destination: "Miami, FL",
        status: "Delivered",
        carrier: "GlobalFreight",
        weight: 1250,
        dimensions: "240x180x200 cm"
      },
      {
        id: "ship-003",
        trackingNumber: "LMS-ABCDE",
        origin: "Houston, TX",
        destination: "Chicago, IL",
        status: "Processing",
        carrier: "MidwestCarriers",
        weight: 455.3,
        dimensions: "150x120x110 cm"
      }
    ],
    vehicles: [
      {
        id: "veh-001",
        type: "Semi-Truck",
        model: "Volvo FH16",
        licensePlate: "TX-4567",
        capacity: 28,
        status: "Available",
        currentLocation: {
          lat: 32.7767,
          lng: -96.7970,
          address: "Dallas, TX"
        },
        maintenanceStatus: "Good condition"
      },
      {
        id: "veh-002",
        type: "Van",
        model: "Mercedes Sprinter",
        licensePlate: "CA-7890",
        capacity: 1.5,
        status: "In Transit",
        currentLocation: {
          lat: 37.7749,
          lng: -122.4194,
          address: "San Francisco, CA"
        },
        maintenanceStatus: "Needs service in 500 miles"
      },
      {
        id: "veh-003",
        type: "Box Truck",
        model: "Ford F-650",
        licensePlate: "NY-1234",
        capacity: 7.5,
        status: "Maintenance",
        currentLocation: {
          lat: 40.7128,
          lng: -74.0060,
          address: "New York, NY"
        },
        maintenanceStatus: "In service - brake system"
      }
    ],
    routes: [
      {
        id: "route-001",
        name: "LA to Seattle Main Route",
        stops: [
          "Los Angeles, CA",
          "Sacramento, CA",
          "Portland, OR",
          "Seattle, WA"
        ],
        distance: 1135,
        estimatedTime: "18 hours",
        vehicleType: "Semi-truck",
        optimizationFactor: "Fuel efficiency"
      },
      {
        id: "route-002",
        name: "Chicago Distribution",
        stops: [
          "Chicago, IL",
          "Indianapolis, IN",
          "Columbus, OH",
          "Cincinnati, OH",
          "Louisville, KY"
        ],
        distance: 648,
        estimatedTime: "10 hours",
        vehicleType: "Box Truck",
        optimizationFactor: "Time optimization"
      }
    ]
  };

  // Function to simulate retrieving data from an external system
  const fetchExternalData = async (type: string, source: string) => {
    setIsSyncingData(true);
    
    // In a real implementation, this would be an API call to your backend
    // which would then fetch the data from the external system
    return new Promise<any[]>((resolve) => {
      setTimeout(() => {
        setIsSyncingData(false);
        resolve(externalDataSamples[type] || []);
      }, 1500);
    });
  };

  // Import toast notification
  const { toast } = useToast();

  // Function to handle importing selected data
  const handleImportSelectedData = async () => {
    if (selectedDataItems.length === 0) {
      toast({
        title: "No items selected",
        description: "Please select at least one item to import",
        variant: "destructive",
      });
      return;
    }
    
    // Set loading state
    setIsSyncingData(true);
    
    try {
      // Filter only the selected items from our externalData array
      const itemsToImport = externalData.filter(item => 
        selectedDataItems.includes(item.id)
      );
      
      // Make API call to save the data
      const response = await fetch(`/api/integrations/import/${externalDataTab}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          items: itemsToImport,
          dataType: externalDataTab,
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to import data: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      // Show success toast
      toast({
        title: "Import successful",
        description: `Successfully imported ${selectedDataItems.length} ${externalDataTab} to your database!`,
        variant: "default",
      });
      
      // Clear selections after successful import
      setSelectedDataItems([]);
    } catch (error: any) {
      console.error('Error importing data:', error);
      
      toast({
        title: "Import failed",
        description: error.message || 'Unknown error occurred',
        variant: "destructive",
      });
    } finally {
      setIsSyncingData(false);
    }
  };

  // Function to handle changing the external data type
  const handleExternalDataTypeChange = (dataType: string) => {
    setExternalDataTab(dataType);
    setSelectedDataItems([]); // Reset selected items
    fetchExternalData(dataType, '')
      .then(data => setExternalData(data));
  };
  
  // Function to handle selecting/deselecting items for import
  const handleSelectDataItem = (id: string) => {
    setSelectedDataItems(prev => {
      if (prev.includes(id)) {
        return prev.filter(itemId => itemId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Function to sync data from a specific credential
  const handleSyncData = (credentialId: number, systemType: string) => {
    setIsSyncingData(true);
    // In a real implementation, this would be an API call to your backend
    // which would then sync from the external system
    
    setTimeout(() => {
      setIsSyncingData(false);
      // Choose the appropriate data type based on system type
      const dataType = systemType === 'CRM' ? 'customers' : 'shipments';
      fetchExternalData(dataType, '')
        .then(data => {
          setExternalData(data);
          setExternalDataTab(dataType);
          setActiveTab('external-data');
        });
    }, 2000);
  };

  const handleOpenAddDialog = (system: any) => {
    setSelectedSystem(system);
    setIsAddDialogOpen(true);
  };

  return (
      <div className="container py-6 mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Integrations</h1>
            <p className="text-muted-foreground mt-1">
              Connect your FreightMind platform with external systems
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Connect {selectedSystem?.name}</DialogTitle>
                <DialogDescription>
                  Enter your API credentials to connect to {selectedSystem?.name}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Connection Name
                  </Label>
                  <Input id="name" placeholder="My Company Connection" className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="api-key" className="text-right">
                    API Key
                  </Label>
                  <Input id="api-key" placeholder="Enter API key" className="col-span-3" type="password" />
                </div>
                {selectedSystem?.name === "Salesforce" || selectedSystem?.name === "HubSpot CRM" ? (
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="api-secret" className="text-right">
                      API Secret
                    </Label>
                    <Input id="api-secret" placeholder="Enter API secret" className="col-span-3" type="password" />
                  </div>
                ) : null}
                {selectedSystem?.name === "Odoo" || selectedSystem?.name === "Zoho CRM" ? (
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subdomain" className="text-right">
                      Subdomain
                    </Label>
                    <Input id="subdomain" placeholder="company" className="col-span-3" />
                  </div>
                ) : null}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Connect</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="systems" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full md:w-auto grid-cols-4">
            <TabsTrigger value="systems">Available Systems</TabsTrigger>
            <TabsTrigger value="credentials">My Connections</TabsTrigger>
            <TabsTrigger value="external-data">
              <Boxes className="h-4 w-4 mr-2" />
              External Data
            </TabsTrigger>
            <TabsTrigger value="logs">Sync Logs</TabsTrigger>
          </TabsList>
          
          <div className="mt-6">
            <TabsContent value="systems">
              <div className="mb-6">
                <Tabs defaultValue="lms" value={activeSystemsTab} onValueChange={setActiveSystemsTab} className="w-full">
                  <TabsList className="grid w-full md:w-auto grid-cols-2">
                    <TabsTrigger value="lms">
                      <Truck className="h-4 w-4 mr-2" />
                      LMS Systems
                    </TabsTrigger>
                    <TabsTrigger value="crm">
                      <Users className="h-4 w-4 mr-2" />
                      CRM Systems
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="lms" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {lmsSystems.map(system => (
                        <Card key={system.id}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <div className="p-2 rounded-md bg-blue-100 text-blue-700">
                                <Truck className="h-5 w-5" />
                              </div>
                              <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                                Available
                              </Badge>
                            </div>
                            <CardTitle className="mt-4">{system.name}</CardTitle>
                            <CardDescription>
                              {system.description}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2 text-sm">
                              {system.features.map((feature, index) => (
                                <div key={index} className="flex items-center">
                                  <Check className="h-4 w-4 text-green-500 mr-2" />
                                  <span>{feature}</span>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                          <CardFooter>
                            <Button className="w-full" onClick={() => handleOpenAddDialog(system)}>
                              <Plus className="h-4 w-4 mr-2" />
                              Connect {system.name}
                            </Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="crm" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {crmSystems.map(system => (
                        <Card key={system.id}>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <div className="p-2 rounded-md bg-purple-100 text-purple-700">
                                <Users className="h-5 w-5" />
                              </div>
                              <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                                Available
                              </Badge>
                            </div>
                            <CardTitle className="mt-4">{system.name}</CardTitle>
                            <CardDescription>
                              {system.description}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2 text-sm">
                              {system.features.map((feature, index) => (
                                <div key={index} className="flex items-center">
                                  <Check className="h-4 w-4 text-green-500 mr-2" />
                                  <span>{feature}</span>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                          <CardFooter>
                            <Button className="w-full" onClick={() => handleOpenAddDialog(system)}>
                              <Plus className="h-4 w-4 mr-2" />
                              Connect {system.name}
                            </Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </TabsContent>

            <TabsContent value="credentials">
              {credentialsLoading ? (
                <div className="flex justify-center p-8">
                  <div className="flex flex-col items-center">
                    <RefreshCw className="h-10 w-10 text-primary animate-spin mb-4" />
                    <p>Loading your integration connections...</p>
                  </div>
                </div>
              ) : credentials && credentials.length > 0 ? (
                <div className="space-y-4">
                  {credentials.map((credential) => (
                    <Card key={credential.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-md bg-blue-100 text-blue-700">
                              {credential.system.type === 'LMS' ? (
                                <Truck className="h-5 w-5" />
                              ) : credential.system.type === 'CRM' ? (
                                <Users className="h-5 w-5" />
                              ) : (
                                <Settings className="h-5 w-5" />
                              )}
                            </div>
                            <div>
                              <CardTitle>{credential.name}</CardTitle>
                              <CardDescription>
                                {credential.system.name} - {credential.system.type}
                              </CardDescription>
                            </div>
                          </div>
                          <Badge 
                            variant="outline" 
                            className={credential.active ? 
                              "bg-green-50 text-green-600 border-green-200" : 
                              "bg-red-50 text-red-600 border-red-200"}
                          >
                            {credential.active ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="text-sm space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">API Key:</span>
                            <span>••••••••••••{credential.apiKey.slice(-4)}</span>
                          </div>
                          {credential.subdomain && (
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Subdomain:</span>
                              <span>{credential.subdomain}</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Last Synced:</span>
                            <span>{credential.lastSyncedAt ? new Date(credential.lastSyncedAt).toLocaleString() : 'Never'}</span>
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter className="flex justify-between">
                        <Button 
                          variant="outline" 
                          size="sm"
                          disabled={isSyncingData}
                          onClick={() => handleSyncData(credential.id, credential.system.type)}
                        >
                          <RefreshCw className={`h-4 w-4 mr-2 ${isSyncingData ? 'animate-spin' : ''}`} />
                          Sync Now
                        </Button>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Settings className="h-4 w-4 mr-2" />
                            Settings
                          </Button>
                          <Button variant="destructive" size="sm">
                            Disconnect
                          </Button>
                        </div>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>No Integration Connections</CardTitle>
                    <CardDescription>
                      You haven't connected any external systems yet.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="py-8 flex flex-col items-center">
                      <div className="p-3 rounded-full bg-amber-100 text-amber-700 mb-4">
                        <AlertCircle className="h-10 w-10" />
                      </div>
                      <p className="text-center mb-6">
                        Connect your FreightMind platform with external LMS and CRM systems to streamline your logistics operations.
                      </p>
                      <Button onClick={() => setActiveTab("systems")}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Your First Integration
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="external-data">
              <Card>
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <CardTitle>External Data</CardTitle>
                      <CardDescription>
                        Data retrieved from your connected external systems. Select data to import into FreightMind.
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={externalDataTab} onValueChange={handleExternalDataTypeChange}>
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Select data type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="customers">Customers</SelectItem>
                          <SelectItem value="shipments">Shipments</SelectItem>
                          <SelectItem value="vehicles">Vehicles</SelectItem>
                          <SelectItem value="routes">Routes</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button 
                        variant="outline" 
                        className="whitespace-nowrap"
                        disabled={isSyncingData}
                        onClick={() => fetchExternalData(externalDataTab, '').then(data => setExternalData(data))}
                      >
                        <RefreshCw className={`h-4 w-4 mr-2 ${isSyncingData ? 'animate-spin' : ''}`} />
                        Refresh Data
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isSyncingData ? (
                    <div className="flex justify-center p-8">
                      <div className="flex flex-col items-center">
                        <RefreshCw className="h-10 w-10 text-primary animate-spin mb-4" />
                        <p>Syncing data from external systems...</p>
                      </div>
                    </div>
                  ) : externalData.length === 0 ? (
                    <div className="border rounded-md p-8 flex flex-col items-center justify-center text-center">
                      <Boxes className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium">No external data available</h3>
                      <p className="text-muted-foreground max-w-md mt-2">
                        Connect to an external system and sync data, or refresh to retrieve the latest data from your connected systems.
                      </p>
                      <Button 
                        className="mt-4" 
                        variant="default"
                        onClick={() => setActiveTab('credentials')}
                      >
                        View My Connections
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium">
                          {externalDataTypes[externalDataTab]?.[0]?.name || 'External Data'}
                        </h3>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {externalData.length} items available
                          </Badge>
                          <Badge variant={selectedDataItems.length > 0 ? "default" : "outline"}>
                            {selectedDataItems.length} selected
                          </Badge>
                          <Button 
                            size="sm"
                            disabled={selectedDataItems.length === 0}
                            onClick={handleImportSelectedData}
                          >
                            <Check className="h-4 w-4 mr-2" />
                            Import Selected
                          </Button>
                        </div>
                      </div>
                      
                      <div className="border rounded-md">
                        <div className="grid grid-cols-12 gap-4 p-4 border-b font-medium text-sm">
                          <div className="col-span-1">Select</div>
                          <div className="col-span-2">ID</div>
                          <div className="col-span-9">Data</div>
                        </div>
                        <div className="max-h-[500px] overflow-y-auto">
                          {externalData.map((item) => (
                            <div 
                              key={item.id} 
                              className="grid grid-cols-12 gap-4 p-4 border-b hover:bg-slate-50 text-sm"
                            >
                              <div className="col-span-1">
                                <input 
                                  type="checkbox" 
                                  checked={selectedDataItems.includes(item.id)}
                                  onChange={() => handleSelectDataItem(item.id)}
                                  className="w-4 h-4 rounded border-gray-300 focus:ring-blue-500"
                                />
                              </div>
                              <div className="col-span-2 text-muted-foreground font-mono">{item.id}</div>
                              <div className="col-span-9 space-y-2">
                                {externalDataTab === 'customers' && (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{item.name}</span>
                                      <Badge variant="outline" className="ml-2">{item.company}</Badge>
                                    </div>
                                    <div className="text-sm text-muted-foreground flex flex-wrap gap-x-4">
                                      <span>{item.email}</span>
                                      <span>{item.phone}</span>
                                      {item.tags && item.tags.map((tag: string) => (
                                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                                      ))}
                                    </div>
                                  </>
                                )}
                                
                                {externalDataTab === 'shipments' && (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{item.trackingNumber}</span>
                                      <Badge variant="outline" className="ml-2">{item.status}</Badge>
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                      <span>From: {item.origin}</span>
                                      <span className="mx-2">→</span>
                                      <span>To: {item.destination}</span>
                                      <span className="mx-2 font-medium">({item.weight} kg)</span>
                                    </div>
                                  </>
                                )}
                                
                                {externalDataTab === 'vehicles' && (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{item.model}</span>
                                      <Badge variant="outline" className="ml-2">{item.type}</Badge>
                                    </div>
                                    <div className="text-sm text-muted-foreground flex flex-wrap gap-x-4">
                                      <span>License: {item.licensePlate}</span>
                                      <span>Capacity: {item.capacity} tons</span>
                                      <span>Status: {item.status}</span>
                                    </div>
                                  </>
                                )}
                                
                                {externalDataTab === 'routes' && (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium">{item.name}</span>
                                      <Badge variant="outline" className="ml-2">
                                        {item.distance} miles
                                      </Badge>
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                      <span>Stops: {item.stops ? item.stops.join(' → ') : 'None'}</span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="logs">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Sync Activity</CardTitle>
                    <CardDescription>
                      Recent integration synchronization activity logs
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <div className="p-4">
                        <div className="flex flex-col gap-8">
                          {/* LMS Sync - FleetOps */}
                          <div className="flex items-start gap-4">
                            <div className="p-2 rounded-full bg-blue-100 text-blue-700">
                              <Activity className="h-5 w-5" />
                            </div>
                            <div className="grid gap-1">
                              <div className="font-medium">FleetOps Shipments Sync Completed</div>
                              <div className="text-sm text-muted-foreground">
                                Successfully synced 24 shipments from FleetOps LMS
                              </div>
                              <div className="flex items-center gap-2 pt-2">
                                <Badge variant="secondary" className="text-xs">FleetOps</Badge>
                                <Badge variant="outline" className="text-xs">LMS</Badge>
                                <span className="text-xs text-muted-foreground">
                                  May 8, 2025 at 3:45 PM
                                </span>
                              </div>
                            </div>
                          </div>
                          <Separator />
                          
                          {/* CRM Sync - HubSpot */}
                          <div className="flex items-start gap-4">
                            <div className="p-2 rounded-full bg-green-100 text-green-700">
                              <Activity className="h-5 w-5" />
                            </div>
                            <div className="grid gap-1">
                              <div className="font-medium">HubSpot Customers Sync Completed</div>
                              <div className="text-sm text-muted-foreground">
                                Successfully imported 12 customers from HubSpot CRM
                              </div>
                              <div className="flex items-center gap-2 pt-2">
                                <Badge variant="secondary" className="text-xs">HubSpot</Badge>
                                <Badge variant="outline" className="text-xs">CRM</Badge>
                                <span className="text-xs text-muted-foreground">
                                  May 7, 2025 at 2:15 PM
                                </span>
                              </div>
                            </div>
                          </div>
                          <Separator />
                          
                          {/* Failed Sync - Samsara */}
                          <div className="flex items-start gap-4">
                            <div className="p-2 rounded-full bg-red-100 text-red-700">
                              <Activity className="h-5 w-5" />
                            </div>
                            <div className="grid gap-1">
                              <div className="font-medium">Samsara Shipment Sync Failed</div>
                              <div className="text-sm text-muted-foreground">
                                Failed to sync shipment SH-3244 - API authentication error
                              </div>
                              <div className="flex items-center gap-2 pt-2">
                                <Badge variant="secondary" className="text-xs">Samsara</Badge>
                                <Badge variant="outline" className="text-xs">LMS</Badge>
                                <span className="text-xs text-muted-foreground">
                                  May 6, 2025 at 10:30 AM
                                </span>
                              </div>
                            </div>
                          </div>
                          <Separator />
                          
                          {/* Salesforce Sync */}
                          <div className="flex items-start gap-4">
                            <div className="p-2 rounded-full bg-blue-100 text-blue-700">
                              <Activity className="h-5 w-5" />
                            </div>
                            <div className="grid gap-1">
                              <div className="font-medium">Salesforce Data Sync Completed</div>
                              <div className="text-sm text-muted-foreground">
                                Successfully synced 8 accounts and 15 contacts from Salesforce
                              </div>
                              <div className="flex items-center gap-2 pt-2">
                                <Badge variant="secondary" className="text-xs">Salesforce</Badge>
                                <Badge variant="outline" className="text-xs">CRM</Badge>
                                <span className="text-xs text-muted-foreground">
                                  May 5, 2025 at 9:15 AM
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline" className="w-full">
                      View All Logs
                    </Button>
                  </CardFooter>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Data Sync Status</CardTitle>
                    <CardDescription>
                      Overview of your integration sync statuses
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-5">
                      {/* FleetOps Status */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Truck className="h-4 w-4 text-blue-600" />
                            <span className="font-medium">FleetOps</span>
                          </div>
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Healthy</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">Last successful sync: 2 hours ago</div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="flex-1 flex items-center gap-1">
                            <span className="font-medium">24</span> 
                            <span className="text-muted-foreground">Shipments</span>
                          </div>
                          <div className="flex-1 flex items-center gap-1">
                            <span className="font-medium">15</span> 
                            <span className="text-muted-foreground">Vehicles</span>
                          </div>
                          <div className="flex-1 flex items-center gap-1">
                            <span className="font-medium">8</span> 
                            <span className="text-muted-foreground">Drivers</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* HubSpot Status */}
                      <Separator />
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-orange-600" />
                            <span className="font-medium">HubSpot CRM</span>
                          </div>
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Healthy</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">Last successful sync: 1 day ago</div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="flex-1 flex items-center gap-1">
                            <span className="font-medium">12</span> 
                            <span className="text-muted-foreground">Customers</span>
                          </div>
                          <div className="flex-1 flex items-center gap-1">
                            <span className="font-medium">35</span> 
                            <span className="text-muted-foreground">Contacts</span>
                          </div>
                          <div className="flex-1 flex items-center gap-1">
                            <span className="font-medium">18</span> 
                            <span className="text-muted-foreground">Deals</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Samsara Status */}
                      <Separator />
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Truck className="h-4 w-4 text-blue-600" />
                            <span className="font-medium">Samsara</span>
                          </div>
                          <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Error</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">Last successful sync: 3 days ago</div>
                        <div className="flex items-center text-xs text-red-600">
                          API authentication error - please check your API credentials
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" size="sm" className="w-full">
                      <Settings className="h-4 w-4 mr-2" />
                      Configure Sync Settings
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
  );
}