import React, { useState, useRef, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Loader2, QrCode, Camera, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';

interface DeliveryScannerProps {
  onSuccess?: (result: {
    shipmentId: number;
    scannedAt: Date;
    deliveryNotes: string;
    success: boolean;
  }) => void;
}

const DeliveryScanner: React.FC<DeliveryScannerProps> = ({ onSuccess }) => {
  const [scanning, setScanning] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [shipmentId, setShipmentId] = useState<number | null>(null);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [scanStatus, setScanStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const scannerRef = useRef<any>(null);
  const scannerDivRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const confirmDeliveryMutation = useMutation({
    mutationFn: async (data: { shipmentId: number; deliveryNotes: string }) => {
      return apiRequest('POST', '/api/driver/confirm-delivery', data);
    },
    onSuccess: () => {
      toast({
        title: 'Delivery Confirmed',
        description: 'The delivery has been successfully confirmed.',
        duration: 5000,
      });

      if (onSuccess) {
        onSuccess({
          shipmentId: shipmentId!,
          scannedAt: new Date(),
          deliveryNotes,
          success: true,
        });
      }

      resetScanner();
    },
    onError: (error) => {
      toast({
        title: 'Error Confirming Delivery',
        description: 'There was an error confirming the delivery. Please try again.',
        variant: 'destructive',
        duration: 5000,
      });
      console.error('Error confirming delivery:', error);
    },
  });

  const startScanner = () => {
    setScanning(true);
    setScanStatus('idle');
    setScannedData(null);
    setShipmentId(null);

    // Wait for next render cycle to ensure the div is available
    setTimeout(() => {
      if (!scannerDivRef.current) return;

      // Clean up previous instance if it exists
      if (scannerRef.current) {
        scannerRef.current.clear();
      }

      try {
        // Create new scanner instance
        scannerRef.current = new Html5QrcodeScanner(
          'qr-reader',
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            formatsToSupport: [0], // Just QR code
            rememberLastUsedCamera: true,
          },
          false // Do not start scanning immediately
        );

        // Define success callback
        const onScanSuccess = (decodedText: string) => {
          console.log('QR Code scanned successfully:', decodedText);
          
          // Stop scanner after successful scan
          if (scannerRef.current) {
            scannerRef.current.clear();
          }

          // Process the decoded text
          processQrCode(decodedText);
        };

        // Define error callback
        const onScanError = (error: any) => {
          console.warn('QR Code scan error:', error);
          // We don't set error state here to avoid interrupting scanning process
        };

        // Start the scanner
        scannerRef.current.render(onScanSuccess, onScanError);
      } catch (error) {
        console.error('Error initializing scanner:', error);
        toast({
          title: 'Scanner Error',
          description: 'Could not initialize the QR code scanner. Please try again.',
          variant: 'destructive',
        });
        setScanning(false);
      }
    }, 100);
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear();
    }
    setScanning(false);
  };

  const resetScanner = () => {
    stopScanner();
    setScannedData(null);
    setShipmentId(null);
    setDeliveryNotes('');
    setScanStatus('idle');
  };

  const processQrCode = (qrData: string) => {
    // Check if QR code contains shipment information
    // Expected format: "shipment-123" where 123 is the shipment ID
    const shipmentMatch = qrData.match(/shipment[-:](\d+)/i);
    
    if (shipmentMatch && shipmentMatch[1]) {
      const parsedShipmentId = parseInt(shipmentMatch[1], 10);
      
      if (!isNaN(parsedShipmentId)) {
        setShipmentId(parsedShipmentId);
        setScannedData(qrData);
        setScanStatus('success');
        
        toast({
          title: 'QR Code Detected',
          description: `Shipment #${parsedShipmentId} QR code scanned successfully.`,
        });
      } else {
        setScanStatus('error');
        toast({
          title: 'Invalid Shipment ID',
          description: 'The QR code does not contain a valid shipment ID.',
          variant: 'destructive',
        });
      }
    } else {
      // Invalid QR code format
      setScanStatus('error');
      setScannedData(qrData);
      
      toast({
        title: 'Invalid QR Code',
        description: 'This QR code is not a valid shipment code. Please scan a proper shipment QR code.',
        variant: 'destructive',
      });
    }
    
    setScanning(false);
  };

  const confirmDelivery = () => {
    if (!shipmentId) {
      toast({
        title: 'Error',
        description: 'No shipment ID found. Please scan a valid QR code first.',
        variant: 'destructive',
      });
      return;
    }

    confirmDeliveryMutation.mutate({
      shipmentId,
      deliveryNotes,
    });
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, []);

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <QrCode className="mr-2 h-5 w-5" />
          Delivery Scanner
        </CardTitle>
        <CardDescription>
          Scan the shipment QR code to confirm delivery
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {/* Scanner view */}
        <div className="space-y-4">
          {!scanning && !scannedData && (
            <div className="p-10 border-2 border-dashed rounded-lg flex flex-col items-center justify-center bg-muted">
              <Camera className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="text-center text-muted-foreground">
                Press the scan button below to activate the camera and scan a shipment QR code
              </p>
            </div>
          )}

          {scanning && (
            <div className="relative">
              <div id="qr-reader" ref={scannerDivRef} className="mx-auto max-w-full"></div>
              <Button 
                variant="secondary" 
                className="absolute top-2 right-2 rounded-full p-2 h-8 w-8"
                onClick={stopScanner}
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </div>
          )}

          {scanStatus === 'success' && (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900 rounded-md space-y-2">
              <div className="flex items-center text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-5 w-5 mr-2" />
                <span className="font-medium">Shipment #{shipmentId} scanned successfully</span>
              </div>

              <div className="pt-3">
                <label htmlFor="delivery-notes" className="block text-sm font-medium mb-1">
                  Delivery Notes
                </label>
                <Textarea
                  id="delivery-notes"
                  placeholder="Enter any relevant notes about this delivery (optional)"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
            </div>
          )}

          {scanStatus === 'error' && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 rounded-md">
              <div className="flex items-center text-red-700 dark:text-red-400">
                <XCircle className="h-5 w-5 mr-2" />
                <span className="font-medium">Invalid QR code</span>
              </div>
              {scannedData && (
                <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                  The scanned code ({scannedData}) is not a valid shipment QR code.
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex flex-col sm:flex-row gap-2">
        {!scanning && scanStatus === 'idle' && (
          <Button
            className="w-full"
            onClick={startScanner}
          >
            <Camera className="mr-2 h-4 w-4" />
            Scan QR Code
          </Button>
        )}

        {scanStatus === 'success' && (
          <>
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={resetScanner}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Scan Again
            </Button>
            <Button
              className="w-full sm:w-auto"
              onClick={confirmDelivery}
              disabled={confirmDeliveryMutation.isPending}
            >
              {confirmDeliveryMutation.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
              ) : (
                <><CheckCircle2 className="mr-2 h-4 w-4" /> Confirm Delivery</>
              )}
            </Button>
          </>
        )}

        {scanStatus === 'error' && (
          <Button
            variant="outline"
            className="w-full"
            onClick={resetScanner}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default DeliveryScanner;