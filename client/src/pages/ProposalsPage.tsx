import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Search, MapPin, Calendar, DollarSign, Truck, CheckCircle, XCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface Proposal {
  id: number;
  bookingId: number;
  proposedShipmentType: string;
  proposedPrice: number;
  estimatedDeliveryDate: string;
  carrier: string;
  vehicleType: string;
  notes?: string;
  status: string;
  createdAt: string;
  booking?: {
    origin: string;
    destination: string;
    requestedShipmentType: string;
    contactName?: string;
    contactEmail?: string;
  };
}

export default function ProposalsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all_statuses');
  const [carrierFilter, setCarrierFilter] = useState('all_carriers');

  // Fetch all proposals
  const { data: proposalsData, isLoading } = useQuery({
    queryKey: ['/api/admin/shipment-proposals'],
    queryFn: async () => {
      const response = await fetch('/api/admin/shipment-proposals', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch proposals');
      return response.json();
    },
  });

  const proposals: Proposal[] = Array.isArray(proposalsData) ? proposalsData : proposalsData?.data || [];

  // Accept proposal mutation with email notification
  const acceptProposalMutation = useMutation({
    mutationFn: async (proposalId: number) => {
      try {
        return await apiRequest('POST', `/api/admin/shipment-proposals/${proposalId}/accept`);
      } catch (error) {
        console.error('Accept mutation error:', error);
        throw new Error(`Failed to accept proposal: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/shipment-proposals'] });
      toast({
        title: "Success",
        description: "Proposal accepted and customer notified via email"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to accept proposal",
        variant: "destructive"
      });
    },
  });

  // Send proposal email mutation
  const sendProposalMutation = useMutation({
    mutationFn: async (proposalId: number) => {
      return await apiRequest('POST', `/api/admin/shipment-proposals/${proposalId}/send`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/shipment-proposals'] });
      toast({
        title: "Success",
        description: "Proposal sent to customer via email"
      });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to send proposal",
        variant: "destructive"
      });
    },
  });

  // Reject proposal mutation
  const rejectProposalMutation = useMutation({
    mutationFn: async (proposalId: number) => {
      try {
        return await apiRequest('POST', `/api/admin/shipment-proposals/${proposalId}/reject`);
      } catch (error) {
        console.error('Reject mutation error:', error);
        throw new Error(`Failed to reject proposal: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/shipment-proposals'] });
      toast({
        title: "Success",
        description: "Proposal rejected"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reject proposal",
        variant: "destructive"
      });
    },
  });

  // Filter proposals
  const filteredProposals = proposals.filter((proposal: Proposal) => {
    const matchesSearch = searchTerm === '' || 
      proposal.carrier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.booking?.origin?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.booking?.destination?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.proposedShipmentType.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all_statuses' || proposal.status === statusFilter;
    const matchesCarrier = carrierFilter === 'all_carriers' || proposal.carrier === carrierFilter;
    
    return matchesSearch && matchesStatus && matchesCarrier;
  });

  // Get unique carriers for filter
  const uniqueCarriers = Array.from(new Set(proposals.map(p => p.carrier)));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Shipment Proposals</h1>
        <p className="text-gray-600 dark:text-gray-300">Review and manage proposals from carriers</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
          <Input
            placeholder="Search proposals..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all_statuses">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="accepted">Accepted</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>

        <Select value={carrierFilter} onValueChange={setCarrierFilter}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by carrier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all_carriers">All Carriers</SelectItem>
            {uniqueCarriers.map((carrier) => (
              <SelectItem key={carrier} value={carrier}>{carrier}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
          {filteredProposals.length} proposals found
        </div>
      </div>

      {/* Proposals Grid */}
      <div className="grid gap-6">
        {filteredProposals.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Truck className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No proposals found</h3>
              <p className="text-gray-500 dark:text-gray-400">No proposals match your current filters.</p>
            </CardContent>
          </Card>
        ) : (
          filteredProposals.map((proposal) => (
            <Card key={proposal.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-semibold text-gray-900">
                      {proposal.carrier}
                    </CardTitle>
                    <CardDescription className="flex items-center mt-1">
                      <MapPin className="w-4 h-4 mr-1" />
                      {proposal.booking?.origin || 'Unknown'} → {proposal.booking?.destination || 'Unknown'}
                    </CardDescription>
                  </div>
                  <Badge className={getStatusColor(proposal.status)}>
                    {getStatusIcon(proposal.status)}
                    <span className="ml-1 capitalize">{proposal.status}</span>
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center">
                    <DollarSign className="w-4 h-4 text-green-600 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Quoted Price</p>
                      <p className="font-semibold">${proposal.proposedPrice.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-blue-600 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Delivery Date</p>
                      <p className="font-semibold">
                        {format(new Date(proposal.estimatedDeliveryDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <Truck className="w-4 h-4 text-purple-600 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Service Type</p>
                      <p className="font-semibold capitalize">{proposal.proposedShipmentType}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 text-orange-600 mr-2" />
                    <div>
                      <p className="text-sm text-gray-500">Submitted</p>
                      <p className="font-semibold">
                        {format(new Date(proposal.createdAt), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                </div>

                {proposal.notes && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-500 mb-1">Notes</p>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{proposal.notes}</p>
                  </div>
                )}

                <div className="mb-4">
                  <p className="text-sm text-gray-500 mb-1">Contact Information</p>
                  <p className="text-gray-700">
                    {proposal.booking?.contactName || 'N/A'} - {proposal.booking?.contactEmail || 'N/A'}
                  </p>
                </div>

                {proposal.status === 'pending' && (
                  <div className="flex flex-col lg:flex-row gap-2 lg:gap-3">
                    <Button
                      onClick={() => sendProposalMutation.mutate(proposal.id)}
                      disabled={sendProposalMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700 text-white w-full lg:w-auto"
                      size="sm"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      <span className="hidden lg:inline">Send to Customer</span>
                      <span className="lg:hidden">Send</span>
                    </Button>
                    <Button
                      onClick={() => acceptProposalMutation.mutate(proposal.id)}
                      disabled={acceptProposalMutation.isPending}
                      className="bg-green-600 hover:bg-green-700 text-white w-full lg:w-auto"
                      size="sm"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      <span className="hidden lg:inline">Accept Proposal</span>
                      <span className="lg:hidden">Accept</span>
                    </Button>
                    <Button
                      onClick={() => rejectProposalMutation.mutate(proposal.id)}
                      disabled={rejectProposalMutation.isPending}
                      variant="outline"
                      className="border-red-600 text-red-600 hover:bg-red-50 w-full lg:w-auto"
                      size="sm"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      <span className="hidden lg:inline">Reject</span>
                      <span className="lg:hidden">Reject</span>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}