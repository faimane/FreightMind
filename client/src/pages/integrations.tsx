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
  ExternalLink 
} from "lucide-react";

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

export default function IntegrationsPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("systems");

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
            <TabsContent value="systems" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* LMS Card */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-md bg-blue-100 text-blue-700">
                        <Package className="h-5 w-5" />
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                        Available
                      </Badge>
                    </div>
                    <CardTitle className="mt-4">Logistics Management System</CardTitle>
                    <CardDescription>
                      Connect with external LMS to sync shipments and tracking information
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span>Import shipments from external LMS</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span>Update shipment statuses automatically</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span>Push shipment information to LMS</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Connect LMS
                    </Button>
                  </CardFooter>
                </Card>

                {/* CRM Card */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-md bg-purple-100 text-purple-700">
                        <Users className="h-5 w-5" />
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                        Available
                      </Badge>
                    </div>
                    <CardTitle className="mt-4">Customer Relationship Management</CardTitle>
                    <CardDescription>
                      Connect with external CRM systems to sync customer data
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span>Import customer data from CRM</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span>Link shipments to customer records</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="h-4 w-4 text-green-500 mr-2" />
                        <span>Sync shipping preferences automatically</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Connect CRM
                    </Button>
                  </CardFooter>
                </Card>

                {/* WMS Card */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-md bg-amber-100 text-amber-700">
                        <ClipboardList className="h-5 w-5" />
                      </div>
                      <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                        Coming Soon
                      </Badge>
                    </div>
                    <CardTitle className="mt-4">Warehouse Management System</CardTitle>
                    <CardDescription>
                      Connect with WMS to synchronize inventory and warehouse operations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Check className="h-4 w-4 mr-2" />
                        <span>Real-time inventory synchronization</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="h-4 w-4 mr-2" />
                        <span>Warehouse operation monitoring</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="h-4 w-4 mr-2" />
                        <span>Optimize space utilization</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" variant="outline" disabled>
                      Coming Soon
                    </Button>
                  </CardFooter>
                </Card>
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
                                <Package className="h-5 w-5" />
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
              <Card>
                <CardHeader>
                  <CardTitle>Integration Sync Logs</CardTitle>
                  <CardDescription>
                    View history of integration synchronization activities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <div className="p-4">
                      <div className="flex flex-col gap-8">
                        <div className="flex items-start gap-4">
                          <div className="p-2 rounded-full bg-blue-100 text-blue-700">
                            <Activity className="h-5 w-5" />
                          </div>
                          <div className="grid gap-1">
                            <div className="font-medium">Shipments Sync Completed</div>
                            <div className="text-sm text-muted-foreground">
                              Successfully synced 24 shipments from external LMS
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                              <Badge variant="secondary" className="text-xs">LMS</Badge>
                              <span className="text-xs text-muted-foreground">
                                May 8, 2025 at 3:45 PM
                              </span>
                            </div>
                          </div>
                        </div>
                        <Separator />
                        <div className="flex items-start gap-4">
                          <div className="p-2 rounded-full bg-green-100 text-green-700">
                            <Activity className="h-5 w-5" />
                          </div>
                          <div className="grid gap-1">
                            <div className="font-medium">Customers Sync Completed</div>
                            <div className="text-sm text-muted-foreground">
                              Successfully imported 12 customers from CRM system
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                              <Badge variant="secondary" className="text-xs">CRM</Badge>
                              <span className="text-xs text-muted-foreground">
                                May 7, 2025 at 2:15 PM
                              </span>
                            </div>
                          </div>
                        </div>
                        <Separator />
                        <div className="flex items-start gap-4">
                          <div className="p-2 rounded-full bg-red-100 text-red-700">
                            <Activity className="h-5 w-5" />
                          </div>
                          <div className="grid gap-1">
                            <div className="font-medium">Shipment Sync Failed</div>
                            <div className="text-sm text-muted-foreground">
                              Failed to sync shipment SH-3244 - API authentication error
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                              <Badge variant="secondary" className="text-xs">LMS</Badge>
                              <span className="text-xs text-muted-foreground">
                                May 6, 2025 at 10:30 AM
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
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </AppLayout>
  );
}