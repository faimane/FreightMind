import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, QrCode, Share2, CopyIcon, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface QrCodeGeneratorProps {
  shipmentId: number;
  trackingNumber: string;
  itemName?: string;
  itemDescription?: string;
  itemCategory?: string;
}

export default function QrCodeGenerator({
  shipmentId,
  trackingNumber,
  itemName = "Shipped Item",
  itemDescription = "Item added via QR code scan",
  itemCategory = "Shipment Item"
}: QrCodeGeneratorProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [qrFormat, setQrFormat] = useState<'json' | 'url' | 'simple'>('json');
  const [isGenerating, setIsGenerating] = useState(true);
  const { toast } = useToast();

  // Generate QR code data based on format
  const generateQrData = () => {
    switch (qrFormat) {
      case 'json':
        // JSON format with all data
        return JSON.stringify({
          shipmentId,
          trackingNumber,
          itemName,
          itemDescription,
          itemCategory,
          timestamp: new Date().toISOString()
        });
      
      case 'url':
        // URL-like format
        return `logitrack://tracking/${trackingNumber}?id=${shipmentId}&name=${encodeURIComponent(itemName)}`;
      
      case 'simple':
        // Just the tracking number
        return trackingNumber;
      
      default:
        return trackingNumber;
    }
  };

  // Generate QR code using Google Charts API
  const generateQrCode = async () => {
    setIsGenerating(true);
    try {
      const data = generateQrData();
      const encodedData = encodeURIComponent(data);
      const qrUrl = `https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=${encodedData}&choe=UTF-8`;
      setQrCodeUrl(qrUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast({
        title: 'Error Generating QR Code',
        description: 'Could not generate QR code. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate QR on mount and when format changes
  useEffect(() => {
    generateQrCode();
  }, [qrFormat, shipmentId, trackingNumber]);

  // Copy QR code data to clipboard
  const copyQrData = () => {
    const data = generateQrData();
    navigator.clipboard.writeText(data)
      .then(() => {
        toast({
          title: 'Copied to Clipboard',
          description: 'QR code data has been copied to your clipboard',
        });
      })
      .catch(err => {
        console.error('Failed to copy:', err);
        toast({
          title: 'Copy Failed',
          description: 'Could not copy QR code data to clipboard',
          variant: 'destructive',
        });
      });
  };

  // Download QR code as image
  const downloadQrCode = () => {
    if (!qrCodeUrl) return;
    
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = `logitrack-shipment-${trackingNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: 'Download Started',
      description: 'QR code image is being downloaded',
    });
  };

  return (
    <Card className="overflow-hidden border-gray-100 dark:border-gray-800 shadow-md">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-blue-600/5 pb-4 border-b border-gray-100 dark:border-gray-800">
        <CardTitle className="flex items-center text-lg">
          <div className="bg-gradient-to-br from-primary to-blue-600 text-white rounded-full p-1.5 mr-3 shadow-sm">
            <QrCode className="h-5 w-5" />
          </div>
          <span className="bg-gradient-to-br from-primary to-blue-600 bg-clip-text text-transparent">
            Shipment QR Code
          </span>
        </CardTitle>
        <CardDescription>
          Generate a QR code for this shipment to easily add items via scanning
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 flex flex-col items-center">
        <div className="mb-4 w-full">
          <div className="text-sm font-medium mb-2">QR Code Format:</div>
          <Select value={qrFormat} onValueChange={(value: 'json' | 'url' | 'simple') => setQrFormat(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="json">JSON (Recommended)</SelectItem>
              <SelectItem value="url">URL Format</SelectItem>
              <SelectItem value="simple">Simple (Tracking Number Only)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800 mb-4">
          {isGenerating ? (
            <div className="w-[300px] h-[300px] flex items-center justify-center bg-gray-50 dark:bg-gray-800 animate-pulse">
              <RefreshCw className="h-8 w-8 text-gray-400 animate-spin" />
            </div>
          ) : qrCodeUrl ? (
            <img 
              src={qrCodeUrl} 
              alt={`QR Code for shipment ${trackingNumber}`} 
              className="w-[300px] h-[300px]"
            />
          ) : (
            <div className="w-[300px] h-[300px] flex items-center justify-center bg-gray-50 dark:bg-gray-800">
              <QrCode className="h-16 w-16 text-gray-300" />
            </div>
          )}
        </div>

        <Alert className="mb-4 bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800/50 text-blue-800 dark:text-blue-300">
          <AlertDescription>
            Scan this code with the FreightMind QR scanner to add items to shipment <strong>{trackingNumber}</strong>
          </AlertDescription>
        </Alert>
      </CardContent>
      <CardFooter className="bg-gray-50 dark:bg-gray-800 p-4 border-t border-gray-100 dark:border-gray-800 flex justify-between">
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-1.5"
          onClick={copyQrData}
        >
          <CopyIcon className="h-4 w-4" />
          <span>Copy Data</span>
        </Button>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-1.5"
            onClick={() => generateQrCode()}
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </Button>
          <Button 
            variant="default" 
            size="sm" 
            className="gap-1.5 bg-primary"
            onClick={downloadQrCode}
            disabled={!qrCodeUrl}
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}