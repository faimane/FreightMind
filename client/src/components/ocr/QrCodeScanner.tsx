import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, QrCode, RotateCcw, CheckCircle2, InfoIcon } from 'lucide-react';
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
    <Card className="w-full border border-gray-100 dark:border-gray-800 shadow-md overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-blue-600/5 border-b border-gray-100 dark:border-gray-800 pb-4">
        <CardTitle className="flex items-center text-lg">
          <div className="bg-gradient-to-br from-primary to-blue-600 text-white rounded-full p-1.5 mr-3 shadow-sm">
            <QrCode className="h-5 w-5" />
          </div>
          <span className="bg-gradient-to-br from-primary to-blue-600 bg-clip-text text-transparent">
            QR Code & Barcode Scanner
          </span>
        </CardTitle>
        <CardDescription className="mt-1 text-gray-600 dark:text-gray-400">
          Scan QR codes or barcodes on shipment items to quickly add them to inventory and track packages
        </CardDescription>
      </CardHeader>
      <CardContent className="p-5">
        <div className="space-y-5">
          {/* The scanner will be rendered inside this div */}
          <div id={scannerContainerId} className="rounded-lg overflow-hidden border border-gray-100 dark:border-gray-800 shadow-inner"></div>

          <div className="flex flex-wrap justify-center gap-3 mt-4">
            <Button 
              onClick={startScanner}
              className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white shadow-md"
            >
              <Camera className="mr-2 h-4 w-4" />
              Start Scanning
            </Button>
            <Button 
              variant="outline" 
              onClick={resetScanner}
              className="border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset Scanner
            </Button>
          </div>

          {addShipmentItemMutation.isPending && (
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-white dark:bg-gray-900 px-2 text-sm text-muted-foreground">
                  Processing scan
                </span>
              </div>
            </div>
          )}

          {error && (
            <Alert variant="destructive" className="border border-red-200 dark:border-red-900/50 shadow-sm animate-in fade-in slide-in-from-top-5 duration-300">
              <AlertTitle className="font-medium">Error Processing Scan</AlertTitle>
              <AlertDescription className="mt-1">{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert variant="default" className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-400 border-green-200 dark:border-green-800/30 shadow-sm animate-in fade-in slide-in-from-top-5 duration-300">
              <CheckCircle2 className="h-4 w-4" />
              <AlertTitle className="font-medium">Scan Processed Successfully</AlertTitle>
              <AlertDescription className="mt-1">{success}</AlertDescription>
            </Alert>
          )}
          
          {lastResult && (
            <div className="mt-4 p-4 border border-gray-100 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-800/50 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-sm flex items-center">
                  <CheckCircle2 className="h-4 w-4 mr-1.5 text-green-500" />
                  Last Scanned Code
                </h4>
                <Badge variant="outline" className="px-2 py-0 h-5 bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30">
                  {typeof lastResult.type === 'string' ? lastResult.type : 'UNKNOWN'}
                </Badge>
              </div>
              <div className="p-3 bg-white dark:bg-gray-900 rounded border border-gray-100 dark:border-gray-700 font-mono text-sm mt-2 break-all">
                {lastResult.code}
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-right italic">
                Successfully processed and added to inventory
              </p>
            </div>
          )}
        </div>
      </CardContent>
      <div className="bg-gray-50 dark:bg-gray-800 p-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-start gap-3">
          <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full p-1.5 mt-0.5">
            <InfoIcon className="h-4 w-4" />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Point your camera at a QR code or barcode to scan. The system will automatically
            process the code and add the item to the appropriate shipment, with email notifications.
          </p>
        </div>
      </div>
    </Card>
  );
}