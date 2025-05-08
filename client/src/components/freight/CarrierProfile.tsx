import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Star, Truck, Map, Mail, Phone, Briefcase, Award, Check } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

// Since we can't directly import the types from the schema (they're not exported as values)
// we'll define interfaces that match the database schema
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
}

interface CarrierVehicle {
  id: number;
  carrierId: number;
  type: string;
  model?: string;
  capacity?: number;
  maxWeight?: number;
  licensePlate?: string;
  manufacturingYear?: number;
  features?: string;
  status: string;
  currentLocationId?: number;
  lastLocationUpdateTime?: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

interface CarrierReview {
  id: number;
  carrierId: number;
  userId: number;
  shipmentId: number;
  rating: number;
  review?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    firstName: string;
    lastName: string;
  };
}

interface Location {
  city: string;
  state: string;
  country: string;
}

interface CarrierProfileProps {
  carrier: Carrier & {
    vehicles?: CarrierVehicle[];
    reviews?: CarrierReview[];
    basedLocation?: Location;
  };
  onSelectCarrier?: (carrierId: number) => void;
  compact?: boolean;
}

export function CarrierProfile({ carrier, onSelectCarrier, compact = false }: CarrierProfileProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('details');
  
  // Parse JSON strings into arrays
  let serviceTypes: string[] = [];
  let specialities: string[] = [];
  
  try {
    if (carrier.serviceTypes) {
      serviceTypes = JSON.parse(carrier.serviceTypes);
    }
  } catch (error) {
    console.error('Error parsing service types:', error);
  }
  
  try {
    if (carrier.specialities) {
      specialities = JSON.parse(carrier.specialities);
    }
  } catch (error) {
    console.error('Error parsing specialities:', error);
  }
  
  // Function to handle carrier selection
  const handleSelectCarrier = () => {
    if (onSelectCarrier) {
      onSelectCarrier(carrier.id);
      toast({
        title: 'Carrier Selected',
        description: `${carrier.name} has been selected for this shipment.`,
      });
    }
  };
  
  // Function to format initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  if (compact) {
    return (
      <Card className="h-full">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback>{getInitials(carrier.name)}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-lg">{carrier.name}</CardTitle>
            </div>
            {carrier.isVerified && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <Check className="h-3 w-3 mr-1" /> Verified
              </Badge>
            )}
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <Map className="h-3 w-3 mr-1" />
            {carrier.basedLocation ? 
              `${carrier.basedLocation.city}, ${carrier.basedLocation.state}` : 
              'Location not specified'}
          </div>
        </CardHeader>
        <CardContent className="pb-2">
          <div className="flex items-center gap-1 mb-1">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`h-4 w-4 ${i < Math.round(carrier.ratingAverage || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
              />
            ))}
            <span className="text-sm ml-1">({carrier.ratingCount || 0})</span>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {serviceTypes.slice(0, 3).map((type, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {type}
              </Badge>
            ))}
            {serviceTypes.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{serviceTypes.length - 3} more
              </Badge>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            size="sm"
            onClick={handleSelectCarrier}
          >
            Select Carrier
          </Button>
        </CardFooter>
      </Card>
    );
  }
  
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback>{getInitials(carrier.name)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="flex items-center gap-2">
                {carrier.name}
                {carrier.isVerified && (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <Check className="h-3 w-3 mr-1" /> Verified
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="flex items-center mt-1">
                <Map className="h-4 w-4 mr-1" />
                {carrier.basedLocation ? 
                  `${carrier.basedLocation.city}, ${carrier.basedLocation.state}, ${carrier.basedLocation.country}` : 
                  'Location not specified'}
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`h-5 w-5 ${i < Math.round(carrier.ratingAverage || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                />
              ))}
              <span className="text-sm ml-1">({carrier.ratingCount || 0} reviews)</span>
            </div>
            <div className="mt-2">
              <Button onClick={handleSelectCarrier}>Select Carrier</Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="details" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="vehicles">Vehicles ({carrier.vehicles?.length || 0})</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({carrier.reviews?.length || 0})</TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-2">Contact Information</h4>
                <div className="space-y-2">
                  <div className="flex items-center text-sm">
                    <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{carrier.contactEmail}</span>
                  </div>
                  {carrier.contactPhone && (
                    <div className="flex items-center text-sm">
                      <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>{carrier.contactPhone}</span>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-2">Company Information</h4>
                <div className="space-y-2">
                  {carrier.companySize && (
                    <div className="flex items-center text-sm">
                      <Briefcase className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>Company Size: {carrier.companySize}</span>
                    </div>
                  )}
                  {carrier.fleetSize && (
                    <div className="flex items-center text-sm">
                      <Truck className="h-4 w-4 mr-2 text-muted-foreground" />
                      <span>Fleet Size: {carrier.fleetSize} vehicles</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <Separator className="my-4" />
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-2">Service Types</h4>
                <div className="flex flex-wrap gap-2">
                  {serviceTypes.length > 0 ? (
                    serviceTypes.map((type, index) => (
                      <Badge key={index} variant="secondary">
                        {type}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">No service types specified</span>
                  )}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium mb-2">Specialities</h4>
                <div className="flex flex-wrap gap-2">
                  {specialities.length > 0 ? (
                    specialities.map((specialty, index) => (
                      <Badge key={index} variant="outline">
                        {specialty}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">No specialities specified</span>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="vehicles" className="mt-4">
            {carrier.vehicles && carrier.vehicles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {carrier.vehicles.map((vehicle) => (
                  <Card key={vehicle.id} className="overflow-hidden">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center">
                        <Truck className="h-4 w-4 mr-2" />
                        {vehicle.type} {vehicle.model && `- ${vehicle.model}`}
                      </CardTitle>
                      <CardDescription>
                        {vehicle.licensePlate}
                        {vehicle.manufacturingYear && ` • ${vehicle.manufacturingYear}`}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pb-2">
                      <div className="space-y-1 text-sm">
                        {vehicle.capacity && (
                          <div>Capacity: {vehicle.capacity} m³</div>
                        )}
                        {vehicle.maxWeight && (
                          <div>Max Weight: {vehicle.maxWeight} kg</div>
                        )}
                        {vehicle.features && (
                          <div className="mt-2">
                            <div className="font-medium mb-1">Features:</div>
                            <div className="flex flex-wrap gap-1">
                              {(() => {
                                try {
                                  const features = JSON.parse(vehicle.features);
                                  return features.map((feature: string, index: number) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {feature}
                                    </Badge>
                                  ));
                                } catch (e) {
                                  return <span className="text-xs text-muted-foreground">{vehicle.features}</span>;
                                }
                              })()}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter className="pt-2">
                      <Badge 
                        variant={vehicle.status === 'active' ? 'default' : 'secondary'}
                        className={vehicle.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                      >
                        {vehicle.status}
                      </Badge>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No vehicles information available
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="reviews" className="mt-4">
            {carrier.reviews && carrier.reviews.length > 0 ? (
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-4">
                  {carrier.reviews.map((review) => (
                    <div key={review.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium">
                          {review.user?.firstName} {review.user?.lastName}
                        </div>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground mb-2">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                      {review.review && (
                        <p className="text-sm">{review.review}</p>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No reviews yet
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}