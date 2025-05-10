import { Helmet } from 'react-helmet';
import { useState } from 'react';
import QrCodeScanner from '@/components/ocr/QrCodeScanner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function DocumentScanner() {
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
        <title>QR & Barcode Scanner - FreightMind</title>
      </Helmet>
      
      <div className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">QR & Barcode Scanner</h1>
          <p className="text-muted-foreground">
            Scan QR codes or barcodes to quickly manage shipments and inventory.
          </p>
        </div>
        
        <Alert className="mb-6">
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            Scan QR codes and barcodes to quickly add items to shipments and inventory.
            Scanned items will be automatically added and notifications sent via email.
          </AlertDescription>
        </Alert>
        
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
        
        <div className="mt-8 grid gap-4 md:grid-cols-1">
          <div className="bg-card p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold text-lg mb-2">QR Code & Barcode Scanning Features</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Quickly scan product QR codes to add items to shipments</li>
              <li>Support for multiple barcode formats (QR, Code39, Code128, etc.)</li>
              <li>Automatic email notifications when items are added</li>
              <li>Real-time inventory updates upon scanning</li>
              <li>Works with both front and rear cameras on mobile devices</li>
              <li>Scan history tracking with automatic timestamp recording</li>
              <li>Support for batch scanning multiple codes in sequence</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}