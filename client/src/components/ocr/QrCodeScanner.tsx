import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, QrCode, RotateCcw, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface ScannerProps {
  onCodeDetected?: (code: string, type: string) => void;
}

export default function QrCodeScanner({ onCodeDetected }: ScannerProps) {
  const [lastResult, setLastResult] = useState<{ code: string; type: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const scannerContainerId = 'qr-reader';
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addShipmentItemMutation = useMutation({
    mutationFn: async ({ code, codeType }: { code: string, codeType: string }) => {
      const response = await apiRequest('POST', '/api/shipment-items/scan', { code, codeType });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add shipment item');
      }
      return await response.json();
    },
    onSuccess: (data) => {
      setSuccess(`Added item to shipment ${data.shipmentTrackingNumber}. 
        ${data.emailSent ? 'Notification email sent to the user.' : ''}`);
      
      toast({
        title: 'Item Added Successfully',
        description: `Added item to shipment ${data.shipmentTrackingNumber}`,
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
      setError(error.message);
      toast({
        title: 'Error Adding Item',
        description: error.message,
        variant: 'destructive',
      });
    }
  });

  const handleScanSuccess = (decodedText: string, decodedResult: any) => {
    // Get the type of code scanned
    const formatType = decodedResult.result?.format || 'UNKNOWN';
    const codeType = typeof formatType === 'string' ? formatType : 'UNKNOWN';
    
    // Store the last result
    setLastResult({ code: decodedText, type: codeType });
    
    // Process the detected code
    addShipmentItemMutation.mutate({ code: decodedText, codeType });
    
    // We don't need to stop the scanner - it will continue scanning for new codes
    // This is useful if the user wants to scan multiple items
  };

  const handleScanError = (errorMessage: string) => {
    // We can ignore most errors as they are normal when no code is in view
    // These occur continuously during scanning
    if (!errorMessage.includes('NotFoundException')) {
      console.error('Scan error:', errorMessage);
    }
  };

  useEffect(() => {
    // Create the scanner when component mounts
    if (!scannerRef.current) {
      scannerRef.current = new Html5QrcodeScanner(
        scannerContainerId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true,
          showTorchButtonIfSupported: true,
          showZoomSliderIfSupported: true,
          defaultZoomValueIfSupported: 2,
        },
        false // Do not start scanning automatically
      );
    }

    return () => {
      // Clean up scanner when component unmounts
      if (scannerRef.current) {
        try {
          scannerRef.current.clear();
        } catch (err) {
          console.error('Error clearing scanner:', err);
        }
      }
    };
  }, []);

  const startScanner = () => {
    setError(null);
    setSuccess(null);
    setLastResult(null);
    
    if (scannerRef.current) {
      scannerRef.current.render(handleScanSuccess, handleScanError);
    }
  };

  const resetScanner = () => {
    setError(null);
    setSuccess(null);
    setLastResult(null);
    
    if (scannerRef.current) {
      try {
        scannerRef.current.clear();
        // Re-render the scanner after a short delay
        setTimeout(() => {
          scannerRef.current?.render(handleScanSuccess, handleScanError);
        }, 500);
      } catch (err) {
        console.error('Error resetting scanner:', err);
      }
    }
  };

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
          {/* The scanner will be rendered inside this div */}
          <div id={scannerContainerId} className="rounded-lg overflow-hidden"></div>

          <div className="flex justify-center space-x-4">
            <Button onClick={startScanner}>
              <Camera className="mr-2 h-4 w-4" />
              Start Scanning
            </Button>
            <Button variant="outline" onClick={resetScanner}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset Scanner
            </Button>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert variant="default" className="bg-green-50 text-green-800 border-green-200">
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>Success</AlertTitle>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
          
          {lastResult && (
            <div className="mt-4 p-4 border rounded-md bg-muted/50">
              <p className="font-medium">Last Scanned Code:</p>
              <p className="font-mono text-sm mt-1">{lastResult.code}</p>
              <p className="text-xs text-muted-foreground mt-1">Type: {typeof lastResult.type === 'string' ? lastResult.type : 'UNKNOWN'}</p>
            </div>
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
        process the code and add the item to the appropriate shipment, with email notifications.
      </CardFooter>
    </Card>
  );
}