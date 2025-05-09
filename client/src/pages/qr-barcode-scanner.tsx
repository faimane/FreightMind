import { Helmet } from 'react-helmet';
import { useState } from 'react';
import QrCodeScanner from '@/components/ocr/QrCodeScanner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { InfoIcon, CheckCircle2, ScanLine, QrCode, PackageCheck, BellRing, RefreshCcw, History, Clock, Smartphone } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useLanguage } from '@/lib/language-context';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function QrBarcodeScanner() {
  const { t } = useLanguage();
  // Keep track of scanned codes for history
  const [scannedCodes, setScannedCodes] = useState<
    Array<{ code: string; type: string; timestamp: Date }>
  >([]);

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
        <title>QR & Barcode Scanner - LogiTrack</title>
      </Helmet>
      
      <div className="container mx-auto px-4 py-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-1 bg-gradient-to-br from-primary to-blue-600 bg-clip-text text-transparent">
              {t('navigation.qr_barcode_scanner')}
            </h1>
            <p className="text-muted-foreground max-w-2xl">
              Scan QR codes or barcodes to quickly manage shipments and inventory with real-time tracking and notifications.
            </p>
          </div>
          <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-3 py-0.5 text-xs font-medium shadow-sm gap-1.5">
            <ScanLine className="h-3.5 w-3.5" />
            <span>Enterprise Feature</span>
          </Badge>
        </div>
        
        <Alert className="mb-6 border-primary/20 bg-primary/5 text-primary">
          <InfoIcon className="h-4 w-4" />
          <AlertTitle className="font-medium text-primary">
            Quick Start
          </AlertTitle>
          <AlertDescription className="text-primary/90">
            Scan QR codes and barcodes to quickly add items to shipments and inventory.
            Scanned items will be automatically added and notifications sent via email.
          </AlertDescription>
        </Alert>
        
        <Tabs defaultValue="scanner" className="w-full mb-6">
          <TabsList className="grid grid-cols-2 mb-4 w-64">
            <TabsTrigger value="scanner" className="flex items-center gap-1.5">
              <QrCode className="h-3.5 w-3.5" />
              <span>Scanner</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-1.5">
              <HistoryClock className="h-3.5 w-3.5" />
              <span>History</span>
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
                      <HistoryClock className="h-4 w-4 text-primary" />
                      Recent Scans
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    {scannedCodes.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                          <ScanLine className="h-7 w-7 text-gray-400" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          No codes have been scanned yet
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Scan a QR code or barcode to see the history here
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
                                Success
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
          
          <TabsContent value="history">
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-800 shadow-md p-6">
              <h3 className="text-lg font-medium mb-4">Scan History</h3>
              
              {scannedCodes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                    <HistoryClock className="h-10 w-10 text-gray-400" />
                  </div>
                  <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">No scan history available</p>
                  <p className="text-sm text-muted-foreground max-w-md">
                    When you scan QR codes or barcodes, they will appear here with timestamps and processing status.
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
                            Processed Successfully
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
                  <h3 className="font-medium text-base mb-1">Multi-Format Support</h3>
                  <p className="text-sm text-muted-foreground">
                    Scans QR, Code39, Code128, and other barcode formats for maximum compatibility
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
                  <h3 className="font-medium text-base mb-1">Instant Notifications</h3>
                  <p className="text-sm text-muted-foreground">
                    Automatic email alerts when items are scanned and added to inventory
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
                  <h3 className="font-medium text-base mb-1">Real-Time Updates</h3>
                  <p className="text-sm text-muted-foreground">
                    Instantly updates inventory and shipment records upon successful scanning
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
                  <h3 className="font-medium text-base mb-1">Multi-Camera Support</h3>
                  <p className="text-sm text-muted-foreground">
                    Works with both front and rear cameras on mobile devices for flexible scanning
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