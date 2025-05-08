import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Search, Filter, CheckCircle, XCircle, AlertTriangle, SortAsc, SortDesc } from 'lucide-react';
import { CarrierProfile } from './CarrierProfile';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

interface CarrierListProps {
  shipmentId?: number;
  onSelectCarrier?: (carrierId: number) => void;
}

export function CarrierList({ shipmentId, onSelectCarrier }: CarrierListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [availability, setAvailability] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  // Define carrier interface based on the schema
  interface Carrier {
    id: number;
    name: string;
    contactEmail: string;
    contactPhone?: string;
    companySize?: string;
    fleetSize?: number;
    basedLocationId?: number;
    serviceAreas?: string;
    serviceTypes?: string;
    specialities?: string;
    availabilityStatus: string;
    ratingAverage?: number;
    ratingCount?: number;
    userId?: number;
    isVerified: boolean;
    isActive: boolean;
    metadata?: any;
    createdAt: string;
    updatedAt: string;
    basedLocation?: {
      city: string;
      state: string;
      country: string;
    };
  }
  
  // Fetch carriers
  const {
    data: carriers,
    isLoading,
    isError,
    error
  } = useQuery<Carrier[]>({
    queryKey: ['/api/carriers'],
    enabled: true
  });
  
  // Fetch freight matches for the shipment if shipmentId is provided
  const {
    data: freightMatches,
    isLoading: isLoadingMatches,
    isError: isErrorMatches
  } = useQuery({
    queryKey: [`/api/shipments/${shipmentId}/matches`],
    enabled: !!shipmentId
  });
  
  // Get AI recommendations for carrier matching
  const {
    data: aiRecommendations,
    isLoading: isLoadingRecommendations,
    isError: isErrorRecommendations,
    refetch: refetchRecommendations
  } = useQuery({
    queryKey: [`/api/freight/recommendations`, shipmentId],
    queryFn: async () => {
      if (!shipmentId) return null;
      const res = await fetch('/api/freight/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ shipmentId })
      });
      
      if (!res.ok) {
        throw new Error('Failed to get AI recommendations');
      }
      
      return res.json();
    },
    enabled: !!shipmentId,
    retry: false
  });
  
  // Filter and sort carriers
  const filteredCarriers = carriers ? carriers.filter((carrier: any) => {
    // Filter by search term
    const matchesSearch = carrier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      carrier.contactEmail.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filter by availability
    const matchesAvailability = availability === 'all' || 
      carrier.availabilityStatus.toLowerCase() === availability.toLowerCase();
    
    return matchesSearch && matchesAvailability;
  }) : [];
  
  // Sort carriers
  const sortedCarriers = [...filteredCarriers].sort((a: any, b: any) => {
    let comparison = 0;
    
    if (sortBy === 'rating') {
      comparison = (b.ratingAverage || 0) - (a.ratingAverage || 0);
    } else if (sortBy === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === 'fleet_size') {
      comparison = (b.fleetSize || 0) - (a.fleetSize || 0);
    }
    
    return sortOrder === 'asc' ? -comparison : comparison;
  });
  
  // Toggle sort order
  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };
  
  const isRecommended = (carrierId: number) => {
    if (!aiRecommendations) return false;
    
    if (aiRecommendations.bestMatch && aiRecommendations.bestMatch.carrierId === carrierId) {
      return 'best';
    }
    
    if (aiRecommendations.alternativeMatches) {
      const altMatch = aiRecommendations.alternativeMatches.find(
        (match: any) => match.carrierId === carrierId
      );
      
      if (altMatch) return 'alternative';
    }
    
    return false;
  };
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold tracking-tight">Freight Carriers</h2>
          <p className="text-muted-foreground">
            Find and select carriers for your shipment
          </p>
        </div>
        
        {shipmentId && (
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => refetchRecommendations()}
            disabled={isLoadingRecommendations}
          >
            {isLoadingRecommendations ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-4 w-4" />
            )}
            Get AI Recommendations
          </Button>
        )}
      </div>
      
      {aiRecommendations && (
        <Card className="bg-slate-50 dark:bg-slate-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-md">AI Recommended Carriers</CardTitle>
            <CardDescription>
              Based on your shipment details and carrier profiles
            </CardDescription>
          </CardHeader>
          <CardContent>
            {aiRecommendations.bestMatch && (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900 dark:text-green-300">
                    Best Match
                  </Badge>
                  <span className="font-medium">{aiRecommendations.bestMatch.carrierName}</span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(aiRecommendations.bestMatch.matchConfidence * 100)}% confidence
                  </span>
                </div>
                
                <div className="mt-2 text-sm">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <p className="font-medium">Estimated Delivery:</p>
                      <p className="text-muted-foreground">
                        {aiRecommendations.estimatedDelivery.minDays}-{aiRecommendations.estimatedDelivery.maxDays} days
                      </p>
                    </div>
                    <div>
                      <p className="font-medium">Estimated Cost:</p>
                      <p className="text-muted-foreground">
                        {aiRecommendations.estimatedCost.currency} {aiRecommendations.estimatedCost.minAmount}-{aiRecommendations.estimatedCost.maxAmount}
                      </p>
                    </div>
                  </div>
                </div>
                
                {aiRecommendations.potentialRisks && aiRecommendations.potentialRisks.length > 0 && (
                  <div className="mt-3 flex gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-muted-foreground">
                      {aiRecommendations.potentialRisks[0]}
                    </p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
      
      <div className="bg-white dark:bg-slate-950 border rounded-md p-4 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search carriers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select
                value={availability}
                onValueChange={setAvailability}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="limited">Limited</SelectItem>
                  <SelectItem value="unavailable">Unavailable</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <Select
                  value={sortBy}
                  onValueChange={setSortBy}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">Rating</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                    <SelectItem value="fleet_size">Fleet Size</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleSortOrder}
                >
                  {sortOrder === 'asc' ? (
                    <SortAsc className="h-4 w-4" />
                  ) : (
                    <SortDesc className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        <Separator />
        
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : isError ? (
          <div className="py-8 text-center">
            <XCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
            <h3 className="text-lg font-medium">Error loading carriers</h3>
            <p className="text-muted-foreground">
              {(error as Error)?.message || "Failed to load carriers. Please try again."}
            </p>
          </div>
        ) : sortedCarriers.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-muted-foreground">No carriers match your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
            {sortedCarriers.map((carrier: any) => {
              const recommendation = isRecommended(carrier.id);
              
              return (
                <div key={carrier.id} className="relative">
                  {recommendation && (
                    <div className={`absolute -top-2 -right-2 z-10 ${
                      recommendation === 'best' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                    } py-1 px-2 rounded-md text-xs font-medium shadow-sm`}>
                      {recommendation === 'best' ? 'Best Match' : 'AI Recommended'}
                    </div>
                  )}
                  <CarrierProfile
                    carrier={carrier}
                    onSelectCarrier={onSelectCarrier}
                    compact={true}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}