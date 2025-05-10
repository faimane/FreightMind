import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/lib/language-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Search,
  Plus,
  Filter,
  MapPin,
  CalendarDays,
  RotateCw,
  Clock,
  Truck,
  ArrowRight,
  Route as RouteIcon,
  ChevronDown,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Map component import - assuming we're using Google Maps
import { GoogleMap, useLoadScript, Marker, DirectionsRenderer } from "@react-google-maps/api";
import { useGoogleMaps } from "@/hooks/use-google-maps";

// RouteData type definition
interface RouteData {
  id: number;
  routeId: string;
  name: string;
  origin: string;
  destination: string;
  status: 'active' | 'planned' | 'completed' | 'cancelled';
  distanceKm: number;
  estimatedTime: string;
  scheduledDate: string;
  vehicleType: string;
  vehicleId: string;
  driverName: string;
  originCoordinates: { lat: number; lng: number };
  destinationCoordinates: { lat: number; lng: number };
  centerCoordinates: { lat: number; lng: number };
  directions?: google.maps.DirectionsResult;
}

// API response types
interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface RouteResponse {
  data: RouteData[];
  pagination: PaginationInfo;
}

export default function RoutesPage() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sort, setSort] = useState<string>("name");
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const limit = 20;
  const [selectedRoute, setSelectedRoute] = useState<RouteData | null>(null);
  const { isLoaded: mapsLoaded } = useGoogleMaps(['places']);

  // Fetch routes data with filtering
  const {
    data: routesResponse,
    isLoading,
    isError
  } = useQuery<RouteResponse>({
    queryKey: [
      "/api/routes",
      { search: searchQuery, status: statusFilter, sort, order, page, limit }
    ],
    retry: 1,
    refetchOnWindowFocus: false
  });
  
  // Extract data and pagination info from the response
  const routes = routesResponse?.data || [];
  const pagination = routesResponse?.pagination;

  return (
    <div className="container mx-auto p-4 sm:p-6">
      <div className="flex flex-col lg:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{t('pages.routes.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('pages.routes.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={t('common.search_routes')}
              className="w-full pl-9 bg-background border-border"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                // Only reset page if we're clearing the search
                if (!e.target.value) {
                  setPage(1);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setPage(1); // Reset to first page on new search
                }
              }}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <Filter className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>{t('common.sort_and_filter')}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">{t('common.sort_by')}</DropdownMenuLabel>
                <DropdownMenuItem 
                  onClick={() => {
                    setSort("name");
                    setPage(1);
                  }}
                  className={sort === "name" ? "bg-accent" : ""}
                >
                  <span className="flex-1">{t('common.route_name')}</span>
                  {sort === "name" && (order === "asc" ? 
                    <ArrowUp className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder("desc");
                    }} /> : 
                    <ArrowDown className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder("asc");
                    }} />
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => {
                    setSort("origin");
                    setPage(1);
                  }}
                  className={sort === "origin" ? "bg-accent" : ""}
                >
                  <span className="flex-1">{t('common.origin')}</span>
                  {sort === "origin" && (order === "asc" ? 
                    <ArrowUp className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder(order === "asc" ? "desc" : "asc");
                    }} /> : 
                    <ArrowDown className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder(order === "asc" ? "desc" : "asc");
                    }} />
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => {
                    setSort("destination");
                    setPage(1);
                  }}
                  className={sort === "destination" ? "bg-accent" : ""}
                >
                  <span className="flex-1">{t('common.destination')}</span>
                  {sort === "destination" && (order === "asc" ? 
                    <ArrowUp className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder(order === "asc" ? "desc" : "asc");
                    }} /> : 
                    <ArrowDown className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder(order === "asc" ? "desc" : "asc");
                    }} />
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => {
                    setSort("scheduledDate");
                    setPage(1);
                  }}
                  className={sort === "scheduledDate" ? "bg-accent" : ""}
                >
                  <span className="flex-1">{t('common.scheduled_date')}</span>
                  {sort === "scheduledDate" && (order === "asc" ? 
                    <ArrowUp className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder(order === "asc" ? "desc" : "asc");
                    }} /> : 
                    <ArrowDown className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder(order === "asc" ? "desc" : "asc");
                    }} />
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => {
                    setSort("status");
                    setPage(1);
                  }}
                  className={sort === "status" ? "bg-accent" : ""}
                >
                  <span className="flex-1">{t('common.status')}</span>
                  {sort === "status" && (order === "asc" ? 
                    <ArrowUp className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder(order === "asc" ? "desc" : "asc");
                    }} /> : 
                    <ArrowDown className="h-4 w-4" onClick={(e) => {
                      e.stopPropagation();
                      setOrder(order === "asc" ? "desc" : "asc");
                    }} />
                  )}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button className="shrink-0 gap-1 sm:gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{t('actions.create_route')}</span>
          </Button>
        </div>
      </div>

      <Tabs 
        defaultValue="all" 
        className="mt-6"
        onValueChange={(value) => {
          setStatusFilter(value);
          setPage(1); // Reset to first page when filter changes
        }}
      >
        <TabsList>
          <TabsTrigger value="all">{t('common.all_routes')}</TabsTrigger>
          <TabsTrigger value="active">{t('common.active')}</TabsTrigger>
          <TabsTrigger value="planned">{t('common.planned')}</TabsTrigger>
          <TabsTrigger value="completed">{t('common.completed')}</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* Routes list */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>{t('pages.routes.active_routes')}</CardTitle>
              <CardDescription>{t('pages.routes.description')}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-360px)]">
                <div className="px-4 pb-4">
                  {isLoading ? (
                    <div className="py-8 text-center">
                      <RotateCw className="animate-spin h-6 w-6 mx-auto text-muted-foreground mb-2" />
                      <p>{t('common.loading')}</p>
                    </div>
                  ) : isError ? (
                    <div className="py-8 text-center">
                      <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                        <p className="text-red-600 dark:text-red-400">{t('errors.failed_to_load_routes')}</p>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="mt-2"
                          onClick={() => {
                            setPage(1);
                            setStatusFilter("all");
                            setSearchQuery("");
                          }}
                        >
                          {t('actions.reset_filters')}
                        </Button>
                      </div>
                    </div>
                  ) : routes && routes.length > 0 ? (
                    <div className="space-y-3 mt-3">
                      {routes.map((route) => (
                        <div 
                          key={route.id}
                          className={`border rounded-lg p-3 cursor-pointer hover:border-primary/50 transition-all ${
                            selectedRoute?.id === route.id 
                              ? "bg-primary/5 border-primary" 
                              : "bg-card hover:bg-accent/50"
                          }`}
                          onClick={() => setSelectedRoute(route)}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-medium">{route.name}</div>
                              <div className="text-xs text-muted-foreground mt-0.5">ID: {route.routeId}</div>
                            </div>
                            <div 
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                route.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100' : 
                                route.status === 'planned' ? 'bg-secondary text-secondary-foreground' : 
                                route.status === 'completed' ? 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100' :
                                'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100'
                              }`}
                            >
                              {route.status}
                            </div>
                          </div>
                          
                          <div className="mt-3 flex flex-col gap-2">
                            <div className="flex items-start gap-2">
                              <MapPin className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                              <div>
                                <div className="text-sm">{route.origin}</div>
                                <div className="text-xs text-muted-foreground">{t('common.origin')}</div>
                              </div>
                            </div>
                            
                            <div className="ml-2 border-l-2 border-dashed border-muted pl-6 py-1">
                              <div className="text-xs text-muted-foreground">{route.distanceKm} km • {route.estimatedTime}</div>
                            </div>
                            
                            <div className="flex items-start gap-2">
                              <MapPin className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                              <div>
                                <div className="text-sm">{route.destination}</div>
                                <div className="text-xs text-muted-foreground">{t('common.destination')}</div>
                              </div>
                            </div>
                          </div>
                          
                          <Separator className="my-3" />
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs">{format(new Date(route.scheduledDate), 'MMM d, yyyy')}</span>
                            </div>
                            
                            <div className="flex items-center gap-1.5">
                              <Truck className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs">{route.vehicleType}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center">
                      <RouteIcon className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-muted-foreground">{t('common.no_routes')}</p>
                    </div>
                  )}
                </div>
                
                {/* Pagination controls */}
                {pagination && pagination.total > 0 && (
                  <div className="flex items-center justify-between p-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      {t('common.showing')} {(pagination.page - 1) * pagination.limit + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} {t('common.of')} {pagination.total} {t('common.routes')}
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page <= 1}
                      >
                        {t('common.previous')}
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                        disabled={page >= pagination.pages}
                      >
                        {t('common.next')}
                      </Button>
                    </div>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
        
        {/* Map view */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="pb-2">
              <CardTitle>
                {selectedRoute ? selectedRoute.name : t('pages.routes.map_view')}
              </CardTitle>
              <CardDescription>
                {selectedRoute 
                  ? `${selectedRoute.origin} → ${selectedRoute.destination}`
                  : t('pages.routes.select_route')
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {mapsLoaded ? (
                selectedRoute ? (
                  <div className="h-[calc(100vh-360px)] rounded-lg overflow-hidden">
                    <GoogleMap
                      mapContainerStyle={{ width: '100%', height: '100%' }}
                      zoom={10}
                      center={selectedRoute.centerCoordinates || { lat: 40.7128, lng: -74.0060 }}
                    >
                      {/* Route markers and directions would be rendered here */}
                      <Marker 
                        position={selectedRoute.originCoordinates || { lat: 40.7128, lng: -74.0060 }} 
                        icon={{
                          url: "https://maps.google.com/mapfiles/ms/icons/green-dot.png"
                        }}
                      />
                      <Marker 
                        position={selectedRoute.destinationCoordinates || { lat: 40.7580, lng: -73.9855 }} 
                        icon={{
                          url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png"
                        }}
                      />
                      
                      {/* If we have directions data */}
                      {selectedRoute.directions && (
                        <DirectionsRenderer
                          directions={selectedRoute.directions}
                          options={{
                            suppressMarkers: true,
                            polylineOptions: {
                              strokeColor: "#3b82f6",
                              strokeWeight: 5,
                              strokeOpacity: 0.8
                            }
                          }}
                        />
                      )}
                    </GoogleMap>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-[calc(100vh-360px)] bg-accent/20 rounded-lg">
                    <RouteIcon className="h-12 w-12 text-muted-foreground mb-3" />
                    <p className="text-center text-muted-foreground">
                      {t('pages.routes.select_route_prompt')}
                    </p>
                  </div>
                )
              ) : (
                <div className="flex items-center justify-center h-[calc(100vh-360px)] bg-accent/20 rounded-lg">
                  <div className="text-center">
                    <RotateCw className="animate-spin h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">{t('common.loading_maps')}</p>
                  </div>
                </div>
              )}
              
              {selectedRoute && (
                <div className="mt-4 border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{t('pages.routes.route_details')}</h3>
                    <Button variant="outline" size="sm">
                      {t('actions.export')}
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                    <div>
                      <p className="text-xs text-muted-foreground">{t('common.distance')}</p>
                      <p className="font-medium">{selectedRoute.distanceKm} km</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{t('common.estimated_time')}</p>
                      <p className="font-medium">{selectedRoute.estimatedTime}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{t('common.scheduled_date')}</p>
                      <p className="font-medium">{format(new Date(selectedRoute.scheduledDate), 'MMMM d, yyyy')}</p>
                    </div>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div>
                    <h4 className="font-medium text-sm mb-2">{t('pages.routes.assigned_driver')}</h4>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                        <Truck className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{selectedRoute.driverName}</p>
                        <p className="text-xs text-muted-foreground">{selectedRoute.vehicleType} • {selectedRoute.vehicleId}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}