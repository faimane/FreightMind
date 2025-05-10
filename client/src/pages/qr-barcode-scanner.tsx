import { Helmet } from 'react-helmet';
import { useState, useEffect } from 'react';
import QrCodeScanner from '@/components/ocr/QrCodeScanner';
import QrCodeGenerator from '@/components/ocr/QrCodeGenerator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { InfoIcon, CheckCircle2, ScanLine, QrCode, QrCodeIcon, PackageCheck, BellRing, RefreshCcw, History, Clock, Smartphone, HistoryIcon, Package, Tag } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/lib/language-context';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function QrBarcodeScanner() {
  const { t } = useLanguage();
  // Keep track of scanned codes for history
  const [scannedCodes, setScannedCodes] = useState<
    Array<{ code: string; type: string; timestamp: Date }>
  >([]);
  
  // State for the shipment selector in generator tab
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  
  // Fetch available shipments for the generator
  const { data: shipments, isLoading: shipmentsLoading } = useQuery({
    queryKey: ['/api/shipments'],
  });

  // Handle newly detected codes
  const handleCodeDetected = (code: string, type: string) => {
    setScannedCodes((prev) => [
      { code, type, timestamp: new Date() },
      ...prev.slice(0, 9), // Keep only the 10 most recent codes
    ]);
  };

  return (
    <>
      <Helmet>
        <title>QR & Barcode Scanner - FreightMind</title>
      </Helmet>
      
      <div className="container mx-auto px-4 py-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-1 bg-gradient-to-br from-primary to-blue-600 bg-clip-text text-transparent">
              {t('navigation.qr_barcode_scanner')}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              {t('scanner.description')}
            </p>
          </div>
          <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-0.5 text-xs font-medium shadow-sm gap-1.5">
            <ScanLine className="h-3.5 w-3.5" />
            <span>{t('scanner.enterprise_feature')}</span>
          </Badge>
        </div>
        
        <Alert className="mb-6 border-primary/20 bg-primary/5 text-primary">
          <InfoIcon className="h-4 w-4" />
          <AlertTitle className="font-medium text-primary">
            {t('scanner.quick_start')}
          </AlertTitle>
          <AlertDescription className="text-primary/90">
            {t('scanner.quick_start_description')}
          </AlertDescription>
        </Alert>
        
        <Tabs defaultValue="scanner" className="w-full mb-6">
          <TabsList className="grid grid-cols-3 mb-4 w-full max-w-md">
            <TabsTrigger value="scanner" className="flex items-center gap-1.5">
              <ScanLine className="h-3.5 w-3.5" />
              <span>{t('scanner.scanner_tab')}</span>
            </TabsTrigger>
            <TabsTrigger value="generate" className="flex items-center gap-1.5">
              <QrCode className="h-3.5 w-3.5" />
              <span>Generate QR</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-1.5">
              <History className="h-3.5 w-3.5" />
              <span>{t('scanner.history_tab')}</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="scanner" className="mx-auto">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <QrCodeScanner onCodeDetected={handleCodeDetected} />
              </div>
              <div>
                <Card className="shadow-md border border-gray-100 dark:border-gray-800 overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-b border-gray-100 dark:border-gray-800 pb-3">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Clock className="h-4 w-4 text-primary" />
                      {t('scanner.scan_history')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    {scannedCodes.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                          <ScanLine className="h-7 w-7 text-gray-400" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {t('scanner.no_codes_scanned')}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {t('scanner.scan_to_see_history')}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {scannedCodes.map((item, i) => (
                          <div key={i} className="border border-gray-100 dark:border-gray-800 rounded-lg p-3 text-sm bg-white dark:bg-gray-900 shadow-sm">
                            <div className="flex items-center text-green-600 mb-1">
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                              <span className="font-medium">{item.type}</span>
                              <Badge variant="outline" className="ml-auto px-1.5 py-0 h-4 bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30 text-[10px]">
                                {t('scanner.success_status')}
                              </Badge>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800 rounded p-2 font-mono text-xs truncate my-1" title={item.code}>
                              {item.code}
                            </div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                              <span>{item.timestamp.toLocaleTimeString()}</span>
                              <span>{item.timestamp.toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="generate">
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800 shadow-md p-6">
              <h3 className="text-lg font-medium mb-4">Generate QR Codes for Shipments</h3>
              
              <div className="mb-6 max-w-md">
                <p className="text-sm text-muted-foreground mb-4">
                  Select a shipment to generate a QR code. This code can be scanned to quickly add items to the shipment.
                </p>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Select Shipment</label>
                    {shipmentsLoading ? (
                      <Skeleton className="h-10 w-full" />
                    ) : (
                      <Select
                        value={selectedShipmentId || ""}
                        onValueChange={(value) => setSelectedShipmentId(value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a shipment" />
                        </SelectTrigger>
                        <SelectContent>
                          {shipments?.shipments?.map((shipment: any) => (
                            <SelectItem key={shipment.id} value={shipment.id.toString()}>
                              {shipment.trackingNumber} - {shipment.origin} to {shipment.destination}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                {selectedShipmentId ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      {shipments?.shipments && selectedShipmentId && (
                        (() => {
                          const shipment = shipments.shipments.find(
                            (s: any) => s.id.toString() === selectedShipmentId
                          );
                          return shipment ? (
                            <QrCodeGenerator
                              shipmentId={shipment.id}
                              trackingNumber={shipment.trackingNumber}
                              itemName={`Item for ${shipment.trackingNumber}`}
                              itemDescription={`Shipment from ${shipment.origin} to ${shipment.destination}`}
                              itemCategory={shipment.shipmentType}
                            />
                          ) : null;
                        })()
                      )}
                    </div>
                    <div>
                      <Card className="shadow-md border border-gray-100 dark:border-gray-800">
                        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-b border-gray-100 dark:border-gray-800 pb-4">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full p-1">
                              <InfoIcon className="h-4 w-4" />
                            </div>
                            <span>How to Use QR Codes</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-5 space-y-4">
                          <div className="space-y-2">
                            <h4 className="font-medium flex items-center">
                              <div className="bg-primary/10 w-5 h-5 rounded-full flex items-center justify-center mr-2">
                                <span className="text-xs text-primary font-bold">1</span>
                              </div>
                              Generate the QR code
                            </h4>
                            <p className="text-sm text-muted-foreground pl-7">
                              Select a shipment and the QR code will be generated automatically.
                              You can choose different formats depending on your needs.
                            </p>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="font-medium flex items-center">
                              <div className="bg-primary/10 w-5 h-5 rounded-full flex items-center justify-center mr-2">
                                <span className="text-xs text-primary font-bold">2</span>
                              </div>
                              Download or share the code
                            </h4>
                            <p className="text-sm text-muted-foreground pl-7">
                              Download the QR code image or copy the data to share with colleagues
                              who need to add items to this shipment.
                            </p>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="font-medium flex items-center">
                              <div className="bg-primary/10 w-5 h-5 rounded-full flex items-center justify-center mr-2">
                                <span className="text-xs text-primary font-bold">3</span>
                              </div>
                              Scan with FreightMind app
                            </h4>
                            <p className="text-sm text-muted-foreground pl-7">
                              Use the scanner tab to scan this QR code. Items will be automatically
                              added to the correct shipment, with notifications sent to the shipment owner.
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                      <Package className="h-10 w-10 text-gray-400" />
                    </div>
                    <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">Select a shipment</p>
                    <p className="text-sm text-muted-foreground max-w-md">
                      Choose a shipment from the dropdown menu above to generate a QR code for it.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="history">
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800 shadow-md p-6">
              <h3 className="text-lg font-medium mb-4">{t('scanner.scan_history')}</h3>
              
              {scannedCodes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                    <History className="h-10 w-10 text-gray-400" />
                  </div>
                  <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">{t('scanner.no_scan_history')}</p>
                  <p className="text-sm text-muted-foreground max-w-md">
                    {t('scanner.scan_history_appear')}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {scannedCodes.map((item, i) => (
                    <Card key={i} className="border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                      <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="px-2 py-0.5 bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800/30">
                            {item.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {item.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4">
                        <div className="bg-gray-50 dark:bg-gray-800 rounded p-2 font-mono text-xs break-all my-2">
                          {item.code}
                        </div>
                        <div className="flex items-center justify-between text-xs mt-2">
                          <span className="text-green-600 flex items-center">
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                            {t('scanner.processed_successfully')}
                          </span>
                          <span className="text-muted-foreground">
                            {item.timestamp.toLocaleDateString()}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 rounded-full p-2.5">
                  <QrCode className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-base mb-1">{t('scanner.multi_format_support')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('scanner.multi_format_description')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 rounded-full p-2.5">
                  <BellRing className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-base mb-1">{t('scanner.instant_notifications')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('scanner.notifications_description')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 rounded-full p-2.5">
                  <PackageCheck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-base mb-1">{t('scanner.real_time_updates')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('scanner.updates_description')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="bg-primary/10 rounded-full p-2.5">
                  <Smartphone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-base mb-1">{t('scanner.multi_camera_support')}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t('scanner.camera_description')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}