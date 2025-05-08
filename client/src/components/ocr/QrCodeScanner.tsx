import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, QrCode, XCircle } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface ScannerProps {
  onCodeDetected?: (code: string, type: string) => void;
}

export default function QrCodeScanner({ onCodeDetected }: ScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'qr-reader';
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: shipments } = useQuery({
    queryKey: ['/api/shipments', { limit: 50 }],
    staleTime: 60000,
  });

  const addShipmentItemMutation = useMutation({
    mutationFn: async ({ code, codeType }: { code: string, codeType: string }) => {
      const response = await apiRequest('POST', '/api/shipment-items/scan', { code, codeType });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add shipment item');
      }
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Item Added Successfully',
        description: `Added item to shipment ${data.shipmentTrackingNumber}. ${data.emailSent ? 'Notification email sent.' : ''}`,
      });
      
      // Invalidate any related queries
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      queryClient.invalidateQueries({ queryKey: ['/api/shipment-items'] });
      
      if (onCodeDetected) {
        onCodeDetected(data.code, data.codeType);
      }
    },
    onError: (error: Error) => {
      toast({
        title: 'Error Adding Item',
        description: error.message,
        variant: 'destructive',
      });
      setError(error.message);
    }
  });

  const startScanner = () => {
    setError(null);
    setIsScanning(true);
    
    if (!scannerRef.current) {
      scannerRef.current = new Html5Qrcode(scannerContainerId);
    }
    
    scannerRef.current.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      },
      (decodedText, decodedResult) => {
        // Successfully scanned
        const codeType = decodedResult.result.format?.formatName || 'UNKNOWN';
        handleCodeDetected(decodedText, codeType);
      },
      (errorMessage) => {
        // QR code scan error (this is often continuous and normal while scanning)
        if (errorMessage.includes('NotFoundException')) {
          // This is a normal "no code found" error, don't display it
          return;
        }
        console.log(`QR Code scanning error: ${errorMessage}`);
      }
    ).catch((err) => {
      console.error("Scanner start error:", err);
      setError('Failed to start camera. Please ensure camera permissions are granted.');
      setIsScanning(false);
    });
  };

  const stopScanner = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop()
        .then(() => {
          setIsScanning(false);
        })
        .catch((err) => {
          console.error("Failed to stop scanner:", err);
        });
    }
  };

  const handleCodeDetected = (code: string, codeType: string) => {
    stopScanner();
    
    // Process the detected code
    addShipmentItemMutation.mutate({ code, codeType });
  };

  // Clean up scanner on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <QrCode className="mr-2 h-5 w-5" />
          QR Code & Barcode Scanner
        </CardTitle>
        <CardDescription>
          Scan QR codes or barcodes on shipment items to quickly add them to inventory
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div 
            id={scannerContainerId} 
            className={`relative overflow-hidden rounded-lg bg-background border ${isScanning ? 'aspect-square' : 'aspect-video flex items-center justify-center min-h-[300px]'}`}
          >
            {!isScanning && (
              <div className="text-center p-8">
                <QrCode className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Click the button below to start scanning</p>
              </div>
            )}
          </div>

          <div className="flex justify-center">
            {!isScanning ? (
              <Button onClick={startScanner}>
                <Camera className="mr-2 h-4 w-4" />
                Start Scanning
              </Button>
            ) : (
              <Button variant="secondary" onClick={stopScanner}>
                <XCircle className="mr-2 h-4 w-4" />
                Stop Scanning
              </Button>
            )}
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {addShipmentItemMutation.isPending && (
            <Alert>
              <AlertTitle>Processing</AlertTitle>
              <AlertDescription>Processing the scanned code...</AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
      <CardFooter className="text-sm text-muted-foreground">
        Point your camera at a QR code or barcode to scan. The system will automatically
        process the code and add the item to the appropriate shipment.
      </CardFooter>
    </Card>
  );
}