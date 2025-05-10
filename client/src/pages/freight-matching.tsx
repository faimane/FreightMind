import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useParams } from 'wouter';
import { CarrierList } from '@/components/freight/CarrierList';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Truck, 
  Package, 
  MapPin, 
  Calendar, 
  Weight, 
  Ruler, 
  CheckCircle2, 
  XCircle, 
  Loader2 
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import SingleShipmentMap from '@/components/ui/single-shipment-map';
import { apiRequest } from '@/lib/queryClient';
import { useLanguage } from '@/lib/language-context';

export default function FreightMatchingPage() {
  const [, setLocation] = useLocation();
  const params = useParams<{ id?: string }>();
  const shipmentId = params.id ? parseInt(params.id) : undefined;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  
  const [selectedCarrierId, setSelectedCarrierId] = useState<number | null>(null);
  const [matchNotes, setMatchNotes] = useState('');
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('carriers');
  
  // Define shipment interface
  interface Shipment {
    id: number;
    trackingNumber: string;
    origin: string;
    destination: string;
    status: string;
    estimatedDelivery?: string;
    shipmentType?: string;
    weight?: number;
    dimensions?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
  }
  
  // Define freight match interface
  interface FreightMatch {
    id: number;
    shipmentId: number;
    carrierId: number;
    status: string;
    matchScore?: number;
    matchReason?: string;
    createdAt: string;
    updatedAt: string;
    respondedAt?: string;
    carrier: {
      id: number;
      name: string;
    };
  }
  
  // Fetch the shipment details
  const {
    data: shipment,
    isLoading: isLoadingShipment,
    isError: isErrorShipment
  } = useQuery<Shipment>({
    queryKey: [`/api/shipments/${shipmentId}`],
    enabled: !!shipmentId
  });
  
  // Fetch existing freight matches for this shipment
  const {
    data: freightMatches,
    isLoading: isLoadingMatches,
    isError: isErrorMatches
  } = useQuery<FreightMatch[]>({
    queryKey: [`/api/shipments/${shipmentId}/matches`],
    enabled: !!shipmentId
  });
  
  // Mutation to create a freight match
  const createFreightMatchMutation = useMutation({
    mutationFn: async (data: { shipmentId: number, carrierId: number, matchReason: string }) => {
      const response = await apiRequest('POST', '/api/freight/matches', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Match created',
        description: 'The carrier has been matched with this shipment.',
      });
      
      // Close dialog and reset state
      setIsConfirmDialogOpen(false);
      setMatchNotes('');
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/shipments/${shipmentId}/matches`] });
      
      // Switch to matches tab
      setActiveTab('matches');
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to create match',
        description: error.message || 'An error occurred while creating the match.',
        variant: 'destructive',
      });
    }
  });
  
  // Mutation to update a freight match status
  const updateFreightMatchStatusMutation = useMutation({
    mutationFn: async ({ matchId, status, notes }: { matchId: number, status: string, notes?: string }) => {
      const response = await apiRequest('PATCH', `/api/freight/matches/${matchId}`, { status, notes });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Status updated',
        description: 'The freight match status has been updated.',
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/shipments/${shipmentId}/matches`] });
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to update status',
        description: error.message || 'An error occurred while updating the status.',
        variant: 'destructive',
      });
    }
  });
  
  const handleCarrierSelect = (carrierId: number) => {
    setSelectedCarrierId(carrierId);
    setIsConfirmDialogOpen(true);
  };
  
  const handleConfirmMatch = () => {
    if (!shipmentId || !selectedCarrierId) return;
    
    createFreightMatchMutation.mutate({
      shipmentId,
      carrierId: selectedCarrierId,
      matchReason: matchNotes || t('freight.manual_match_by_user')
    });
  };
  
  const handleStatusUpdate = (matchId: number, status: string) => {
    updateFreightMatchStatusMutation.mutate({ matchId, status });
  };
  
  if (!shipmentId) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">{t('freight.no_shipment_selected')}</h2>
          <p className="text-muted-foreground mb-6">{t('freight.select_shipment_message')}</p>
          <Button onClick={() => setLocation('/shipments')}>
            {t('freight.go_to_shipments')}
          </Button>
        </div>
      </div>
    );
  }
  
  if (isLoadingShipment) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }
  
  if (isErrorShipment || !shipment) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">{t('freight.error_loading_shipment')}</h2>
          <p className="text-muted-foreground mb-6">{t('freight.couldnt_load_shipment')}</p>
          <Button onClick={() => setLocation('/shipments')}>
            {t('common.go_back')}
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <Button
          variant="ghost"
          className="flex items-center gap-2 hover:bg-transparent hover:underline p-0"
          onClick={() => setLocation('/shipments')}
        >
          <ArrowLeft className="h-4 w-4" />
          {t('freight.back_to_shipments')}
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Shipment Details */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">{t('freight.shipment_title', { number: shipment.trackingNumber })}</CardTitle>
                <CardDescription>
                  {t('freight.created_on', { date: new Date(shipment.createdAt).toLocaleDateString() })}
                </CardDescription>
              </div>
              <Badge className={
                shipment.status === 'delivered' ? 'bg-green-100 text-green-800 hover:bg-green-200' :
                shipment.status === 'in_transit' ? 'bg-blue-100 text-blue-800 hover:bg-blue-200' :
                shipment.status === 'pending' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' : 
                shipment.status === 'delayed' ? 'bg-red-100 text-red-800 hover:bg-red-200' : 
                'bg-gray-100 text-gray-800 hover:bg-gray-200'
              }>
                {shipment.status === 'in_transit' ? t('shipment.status.in_transit') : 
                 t(`shipment.status.${shipment.status}`)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{t('shipment.origin')}</div>
                      <div className="text-sm text-muted-foreground">{shipment.origin}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{t('shipment.destination')}</div>
                      <div className="text-sm text-muted-foreground">{shipment.destination}</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Package className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{t('shipment.type')}</div>
                      <div className="text-sm text-muted-foreground">
                        {shipment.shipmentType ? shipment.shipmentType.charAt(0).toUpperCase() + shipment.shipmentType.slice(1) : "Standard"}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{t('shipment.estimated_delivery')}</div>
                      <div className="text-sm text-muted-foreground">
                        {shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toLocaleDateString() : t('common.not_specified')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Weight className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{t('shipment.weight')}</div>
                      <div className="text-sm text-muted-foreground">{shipment.weight || t('common.not_specified')} kg</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Ruler className="h-4 w-4 mt-0.5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{t('shipment.dimensions')}</div>
                      <div className="text-sm text-muted-foreground">{shipment.dimensions || t('common.not_specified')}</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                {shipment.notes && (
                  <div className="flex items-start gap-2">
                    <div>
                      <div className="font-medium">{t('shipment.notes')}</div>
                      <div className="text-sm text-muted-foreground">{shipment.notes}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Shipment Map */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-md">{t('freight.route_map')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] rounded-md overflow-hidden">
              {shipment.origin && shipment.destination && (
                <SingleShipmentMap 
                  origin={shipment.origin}
                  destination={shipment.destination}
                  shipmentStatus={shipment.status}
                  className="h-[200px]"
                />
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="carriers" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="carriers" className="flex items-center gap-2">
            <Truck className="h-4 w-4" />
            {t('freight.find_carriers')}
          </TabsTrigger>
          <TabsTrigger value="matches" className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {t('freight.matches')} {freightMatches && freightMatches.length > 0 ? `(${freightMatches.length})` : ''}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="carriers" className="mt-6">
          <CarrierList 
            shipmentId={shipmentId} 
            onSelectCarrier={handleCarrierSelect} 
          />
        </TabsContent>
        
        <TabsContent value="matches" className="mt-6">
          {isLoadingMatches ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : isErrorMatches ? (
            <div className="text-center py-12">
              <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-medium mb-2">{t('freight.error_loading_matches')}</h3>
              <p className="text-muted-foreground">{t('freight.couldnt_load_matches')}</p>
            </div>
          ) : freightMatches?.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-xl font-medium mb-2">{t('freight.no_matches_found')}</h3>
              <p className="text-muted-foreground mb-6">
                {t('freight.no_matches_description')}
              </p>
              <Button onClick={() => setActiveTab('carriers')}>
                {t('freight.find_carriers')}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight">{t('freight.freight_matches')}</h2>
              <p className="text-muted-foreground">
                {t('freight.manage_carrier_matches')}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {freightMatches && freightMatches.map((match: FreightMatch) => (
                  <Card key={match.id} className="overflow-hidden">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-base">{match.carrier.name}</CardTitle>
                        <Badge className={
                          match.status === 'completed' ? 'bg-green-100 text-green-800' :
                          match.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                          match.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          match.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }>
                          {t(`freight.match_status.${match.status}`, { status: match.status.charAt(0).toUpperCase() + match.status.slice(1) })}
                        </Badge>
                      </div>
                      {match.matchScore && (
                        <CardDescription>
                          {t('freight.match_score')}: {Math.round(match.matchScore)}%
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="pb-2">
                      {match.matchReason && (
                        <p className="text-sm text-muted-foreground mb-3">
                          {match.matchReason}
                        </p>
                      )}
                      
                      <div className="text-xs text-muted-foreground">
                        <div>{t('freight.created')}: {new Date(match.createdAt).toLocaleString()}</div>
                        {match.respondedAt && (
                          <div>{t('freight.responded')}: {new Date(match.respondedAt).toLocaleString()}</div>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between pt-2">
                      {match.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusUpdate(match.id, 'accepted')}
                          >
                            {t('freight.accept')}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStatusUpdate(match.id, 'rejected')}
                          >
                            {t('freight.reject')}
                          </Button>
                        </>
                      )}
                      
                      {match.status === 'accepted' && (
                        <Button
                          size="sm"
                          className="ml-auto"
                          onClick={() => handleStatusUpdate(match.id, 'completed')}
                        >
                          {t('freight.complete')}
                        </Button>
                      )}
                      
                      {(match.status === 'completed' || match.status === 'rejected') && (
                        <span className="text-sm text-muted-foreground">
                          {t('freight.no_actions_available')}
                        </span>
                      )}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
      
      {/* Confirmation Dialog */}
      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('freight.confirm_carrier_match')}</DialogTitle>
            <DialogDescription>
              {t('freight.confirm_match_description')}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="notes">{t('freight.additional_notes')}</Label>
              <Textarea
                id="notes"
                placeholder={t('freight.notes_placeholder')}
                value={matchNotes}
                onChange={(e) => setMatchNotes(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsConfirmDialogOpen(false)}
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleConfirmMatch}
              disabled={createFreightMatchMutation.isPending}
            >
              {createFreightMatchMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {t('freight.confirm_match')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}