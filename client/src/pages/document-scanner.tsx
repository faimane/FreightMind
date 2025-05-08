import { Helmet } from 'react-helmet';
import { useState } from 'react';
import ScannerComponent from '@/components/ocr/ScannerComponent';
import QrCodeScanner from '@/components/ocr/QrCodeScanner';
import AppLayout from '@/components/layout/AppLayout';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { InfoIcon, CheckCircle2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QrCode, Camera, FileText } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function DocumentScanner() {
  const [scannedCodes, setScannedCodes] = useState<
    Array<{ code: string; type: string; timestamp: Date }>
  >([]);

  const handleCodeDetected = (code: string, type: string) => {
    setScannedCodes((prev) => [
      { code, type, timestamp: new Date() },
      ...prev.slice(0, 9), // Keep only the 10 most recent codes
    ]);
  };

  return (
    <AppLayout>
      <Helmet>
        <title>Document Scanner - LogiTrack</title>
      </Helmet>
      
      <div className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Document Scanner</h1>
          <p className="text-muted-foreground">
            Scan documents, QR codes, or barcodes to manage shipments and inventory.
          </p>
        </div>
        
        <Alert className="mb-6">
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            This tool supports both OCR (Optical Character Recognition) for document scanning and QR/barcode scanning
            for quick shipment item processing. Scanned items will be added to inventory and notifications sent via email.
          </AlertDescription>
        </Alert>
        
        <Tabs defaultValue="qrcode" className="w-full mb-8">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="qrcode">
              <QrCode className="mr-2 h-4 w-4" />
              QR Code / Barcode
            </TabsTrigger>
            <TabsTrigger value="ocr">
              <FileText className="mr-2 h-4 w-4" />
              Document OCR
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="qrcode">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <QrCodeScanner onCodeDetected={handleCodeDetected} />
              </div>
              <div>
                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Scan History</h3>
                  
                  {scannedCodes.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">
                      No codes have been scanned yet. 
                      Scan a QR code or barcode to see the history here.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {scannedCodes.map((item, i) => (
                        <div key={i} className="border rounded-md p-2 text-sm">
                          <div className="flex items-center text-green-600 mb-1">
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                            <span className="font-medium">{item.type}</span>
                          </div>
                          <p className="font-mono text-xs truncate" title={item.code}>
                            {item.code}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="ocr">
            <ScannerComponent />
          </TabsContent>
        </Tabs>
        
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="bg-card p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold text-lg mb-2">QR Code & Barcode Scanning</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Quickly scan product QR codes to add items to shipments</li>
              <li>Support for multiple barcode formats (QR, Code39, Code128, etc.)</li>
              <li>Automatic email notifications when items are added</li>
              <li>Real-time inventory updates upon scanning</li>
              <li>Works with both front and rear cameras on mobile devices</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold text-lg mb-2">Document OCR</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Extract tracking numbers from shipping labels</li>
              <li>Digitize paper invoices and receipts</li>
              <li>Scan shipping manifests and packing lists</li>
              <li>Extract addresses from shipping documents</li>
              <li>Capture product codes and item descriptions</li>
            </ul>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}