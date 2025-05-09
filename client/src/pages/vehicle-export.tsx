import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CarrierSelect } from '@/components/carriers/CarrierSelect';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info, AlertTriangle, Download, Map, FileText, FileJson, Activity } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useLanguage } from '@/lib/language-context';
import { useToast } from '@/hooks/use-toast';
import { getQueryFn } from '@/lib/queryClient';

export default function VehicleExportPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedCarrierId, setSelectedCarrierId] = useState<string>('');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [exportFormat, setExportFormat] = useState<string>('html');

  // Define carrier and vehicle types
  interface Carrier {
    id: number;
    name: string;
  }
  
  interface Vehicle {
    id: number;
    license_plate: string;
    model: string;
  }

  // Fetch all carriers
  const { data: carriers, isLoading: isLoadingCarriers } = useQuery<Carrier[]>({
    queryKey: ['/api/carriers'],
    queryFn: () => fetch('/api/carriers').then(res => {
      if (!res.ok) {
        if (res.status === 401) return null;
        throw new Error('Network response was not ok');
      }
      return res.json();
    }),
    enabled: !!user && user.role === 'admin'
  });

  // Fetch vehicles when a carrier is selected
  const { data: vehicles, isLoading: isLoadingVehicles } = useQuery<Vehicle[]>({
    queryKey: ['/api/vehicles', selectedCarrierId],
    queryFn: () => fetch(`/api/vehicles?carrierId=${selectedCarrierId}`).then(res => {
      if (!res.ok) {
        if (res.status === 401) return null;
        throw new Error('Network response was not ok');
      }
      return res.json();
    }),
    enabled: !!selectedCarrierId && selectedCarrierId !== 'all'
  });

  // Handle carrier selection change
  const handleCarrierChange = (carrierId: string) => {
    setSelectedCarrierId(carrierId);
    setSelectedVehicleId(''); // Reset vehicle selection when carrier changes
  };

  // Handle vehicle selection change
  const handleVehicleChange = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
  };

  // Handle export format selection change
  const handleFormatChange = (format: string) => {
    setExportFormat(format);
  };

  // Handle export button click
  const handleExport = () => {
    let url = `/api/vehicles/export/${exportFormat}`;
    const params = new URLSearchParams();
    
    if (selectedCarrierId && selectedCarrierId !== 'all') {
      params.append('carrierId', selectedCarrierId);
    }
    
    if (selectedVehicleId && selectedVehicleId !== 'all') {
      params.append('vehicleId', selectedVehicleId);
    }
    
    const queryString = params.toString();
    if (queryString) {
      url = `${url}?${queryString}`;
    }
    
    // Open in a new tab or trigger download
    window.open(url, '_blank');
    
    toast({
      title: t('Export started'),
      description: t('Your vehicle location data is being prepared for download'),
    });
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="container mx-auto p-4 mt-8">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>{t('Access Denied')}</AlertTitle>
          <AlertDescription>
            {t('You need administrator privileges to access this page.')}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">{t('Vehicle Location Export')}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Options Card */}
        <Card>
          <CardHeader>
            <CardTitle>{t('Export Options')}</CardTitle>
            <CardDescription>
              {t('Configure the vehicle location data you want to export')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Carrier Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('Carrier')}</label>
              {isLoadingCarriers ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select
                  value={selectedCarrierId}
                  onValueChange={handleCarrierChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('Select a carrier')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('All Carriers')}</SelectItem>
                    {carriers?.map((carrier: Carrier) => (
                      <SelectItem key={carrier.id} value={carrier.id.toString()}>
                        {carrier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            
            {/* Vehicle Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('Vehicle')}</label>
              {selectedCarrierId && selectedCarrierId !== 'all' ? (
                isLoadingVehicles ? (
                  <Skeleton className="h-10 w-full" />
                ) : (
                  <Select
                    value={selectedVehicleId}
                    onValueChange={handleVehicleChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('Select a vehicle')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('All Vehicles')}</SelectItem>
                      {vehicles?.map((vehicle: Vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                          {vehicle.license_plate} ({vehicle.model})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )
              ) : (
                <Select disabled>
                  <SelectTrigger>
                    <SelectValue placeholder={t('Select a carrier first')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('No vehicles')}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
            
            {/* Export Format Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('Export Format')}</label>
              <Select
                value={exportFormat}
                onValueChange={handleFormatChange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="html">
                    <div className="flex items-center gap-2">
                      <Map className="h-4 w-4" />
                      <span>{t('Interactive HTML Map')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="csv">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      <span>{t('CSV File')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="json">
                    <div className="flex items-center gap-2">
                      <FileJson className="h-4 w-4" />
                      <span>{t('JSON Data')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="kml">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      <span>{t('KML File (Google Earth)')}</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={handleExport} 
              className="w-full"
              disabled={!exportFormat}
            >
              <Download className="mr-2 h-4 w-4" />
              {t('Export Vehicle Location Data')}
            </Button>
          </CardFooter>
        </Card>
        
        {/* Format Information Card */}
        <Card>
          <CardHeader>
            <CardTitle>{t('Export Format Information')}</CardTitle>
            <CardDescription>
              {t('Learn about the different export formats available')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <Map className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-medium">{t('Interactive HTML Map')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('An HTML file with an interactive map showing all vehicle locations. The file can be opened in any web browser and includes a table with detailed vehicle information.')}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <FileText className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <h3 className="font-medium">{t('CSV File')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('A comma-separated values file that can be opened in Excel or any spreadsheet software. Ideal for data analysis or creating custom reports.')}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <FileJson className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="font-medium">{t('JSON Data')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('Raw JSON data that can be used for integrating with other systems or for custom development purposes.')}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  <Activity className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <h3 className="font-medium">{t('KML File (Google Earth)')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('Keyhole Markup Language file that can be opened in Google Earth or other mapping applications for advanced visualization of vehicle locations.')}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>{t('Client Sharing')}</AlertTitle>
              <AlertDescription className="text-sm">
                {t('These export files are designed to be shared with your clients to provide them with accurate vehicle location information.')}
              </AlertDescription>
            </Alert>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}