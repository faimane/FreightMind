import { useEffect, useState } from "react";
import { Link } from "wouter";
import AppLayout from "@/components/layout/AppLayout";
import { useLanguage } from "@/lib/language-context";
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

  const handleOpenAddDialog = (system: any) => {
    setSelectedSystem(system);
    setIsAddDialogOpen(true);
  };

  return (
    <AppLayout>
      <div className="container py-6 mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Integrations</h1>
            <p className="text-muted-foreground mt-1">
              Connect your LogiTrack platform with external systems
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
          <Button className="mt-4 md:mt-0">
            <Plus className="h-4 w-4 mr-2" />
            Add Integration
          </Button>
        </div>

        <Tabs defaultValue="systems" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full md:w-auto grid-cols-3">
            <TabsTrigger value="systems">Available Systems</TabsTrigger>
            <TabsTrigger value="credentials">My Connections</TabsTrigger>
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
                        <Button variant="outline" size="sm">
                          <RefreshCw className="h-4 w-4 mr-2" />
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
                        Connect your LogiTrack platform with external LMS and CRM systems to streamline your logistics operations.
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
    </AppLayout>
  );
}