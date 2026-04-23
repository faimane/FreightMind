import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { MapPin, Calendar, DollarSign, Truck, CheckCircle, XCircle, Clock, Send, X } from 'lucide-react';
import { format } from 'date-fns';
import { PageHeader } from '@/components/shared/PageHeader';
import { FilterBar } from '@/components/shared/FilterBar';
import { FilterSelect } from '@/components/shared/FilterSelect';
import { ActionMenu } from '@/components/shared/ActionMenu';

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
  const [statusFilter, setStatusFilter] = useState('');
  const [carrierFilter, setCarrierFilter] = useState('');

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
    
    const matchesStatus = statusFilter === '' || proposal.status === statusFilter;
    const matchesCarrier = carrierFilter === '' || proposal.carrier === carrierFilter;
    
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
      <PageHeader
        icon={Truck}
        title="Shipment Proposals"
        subtitle="Review and manage proposals from carriers"
        stats={[{ label: 'proposals found', value: filteredProposals.length }]}
      />

      <FilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search proposals..."
        filters={
          <>
            <FilterSelect
              value={statusFilter}
              onChange={setStatusFilter}
              placeholder="All statuses"
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'accepted', label: 'Accepted' },
                { value: 'rejected', label: 'Rejected' },
              ]}
            />
            <FilterSelect
              value={carrierFilter}
              onChange={setCarrierFilter}
              placeholder="All carriers"
              options={uniqueCarriers.map((carrier) => ({ value: carrier, label: carrier }))}
              minWidth="min-w-[160px]"
            />
          </>
        }
      />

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
                  <div className="flex items-center gap-2 mt-4">
                    <Button
                      onClick={() => acceptProposalMutation.mutate(proposal.id)}
                      disabled={acceptProposalMutation.isPending}
                      className="bg-teal-500 hover:bg-teal-600 text-white"
                      size="sm"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Accept Proposal
                    </Button>
                    <ActionMenu
                      items={[
                        {
                          label: 'Send to Customer',
                          icon: Send,
                          onClick: () => sendProposalMutation.mutate(proposal.id),
                        },
                        {
                          label: 'Reject Proposal',
                          icon: X,
                          onClick: () => rejectProposalMutation.mutate(proposal.id),
                          variant: 'destructive',
                          separator: true,
                        },
                      ]}
                    />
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