import { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { createWorker } from 'tesseract.js';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Camera, Copy, FileText, Upload, AlertTriangle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export default function ScannerComponent() {
  const [image, setImage] = useState<string | null>(null);
  const [text, setText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('camera');
  const [scanError, setScanError] = useState<string | null>(null);
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const captureImage = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setImage(imageSrc);
        setScanError(null);
      } else {
        setScanError('Failed to capture image. Please ensure camera permissions are granted.');
      }
    }
  }, [webcamRef]);

  const processImage = useCallback(async () => {
    if (!image) {
      toast({
        title: "No image to process",
        description: "Please capture or upload an image first.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setScanError(null);
    setText('');
    
    try {
      const worker = await createWorker('eng');
      const { data: { text } } = await worker.recognize(image);
      setText(text);
      await worker.terminate();
      
      toast({
        title: "OCR Processing Complete",
        description: "Text has been extracted from the image.",
      });
    } catch (error) {
      console.error('OCR error:', error);
      setScanError('Failed to extract text from the image. Please try again with a clearer image.');
      toast({
        title: "OCR Processing Failed",
        description: "There was an error processing your image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  }, [image, toast]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setScanError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text).then(
      () => {
        toast({
          title: "Text Copied",
          description: "The extracted text has been copied to clipboard.",
        });
      },
      () => {
        toast({
          title: "Copy Failed",
          description: "Failed to copy text to clipboard.",
          variant: "destructive",
        });
      }
    );
  };

  const resetScanner = () => {
    setImage(null);
    setText('');
    setScanError(null);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Shipment Document Scanner</CardTitle>
          <CardDescription>
            Scan shipment documents, labels or invoices to extract text using OCR technology.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="camera">
                <Camera className="mr-2 h-4 w-4" />
                Camera Scan
              </TabsTrigger>
              <TabsTrigger value="upload">
                <Upload className="mr-2 h-4 w-4" />
                Upload Document
              </TabsTrigger>
            </TabsList>

            <TabsContent value="camera" className="space-y-4">
              {!image ? (
                <div className="relative overflow-hidden rounded-lg border border-dashed bg-background p-1 aspect-video">
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{
                      facingMode: "environment"
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-lg border border-dashed bg-background p-1 aspect-video">
                  <img src={image} alt="Captured" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {!image ? (
                  <Button onClick={captureImage}>
                    <Camera className="mr-2 h-4 w-4" />
                    Capture Image
                  </Button>
                ) : (
                  <>
                    <Button onClick={resetScanner}>
                      <Camera className="mr-2 h-4 w-4" />
                      Take New Photo
                    </Button>
                    <Button onClick={processImage} disabled={isProcessing || !image} variant="secondary">
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <FileText className="mr-2 h-4 w-4" />
                          Extract Text
                        </>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </TabsContent>

            <TabsContent value="upload" className="space-y-4">
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
              />

              {!image ? (
                <div 
                  onClick={triggerFileInput}
                  className="cursor-pointer flex flex-col items-center justify-center rounded-lg border border-dashed bg-background p-8 aspect-video"
                >
                  <Upload className="h-10 w-10 text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground">Click to upload an image of your document</p>
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-lg border border-dashed bg-background p-1 aspect-video">
                  <img src={image} alt="Uploaded" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button onClick={triggerFileInput}>
                  <Upload className="mr-2 h-4 w-4" />
                  {image ? "Choose Different File" : "Upload Image"}
                </Button>
                {image && (
                  <>
                    <Button onClick={resetScanner}>
                      Reset
                    </Button>
                    <Button onClick={processImage} disabled={isProcessing || !image} variant="secondary">
                      {isProcessing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <FileText className="mr-2 h-4 w-4" />
                          Extract Text
                        </>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </TabsContent>
          </Tabs>

          {scanError && (
            <Alert variant="destructive" className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{scanError}</AlertDescription>
            </Alert>
          )}

          {(text || isProcessing) && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-medium">Extracted Text</h3>
                {text && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={copyToClipboard}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Text
                  </Button>
                )}
              </div>
              <Textarea
                value={isProcessing ? "Processing..." : text}
                readOnly
                className="min-h-[200px]"
                placeholder={isProcessing ? "Extracting text from image..." : "Extracted text will appear here"}
              />
            </div>
          )}
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground">
          Use OCR to extract text from shipment labels, invoices, and other documents.
          For best results, ensure good lighting and a clear image.
        </CardFooter>
      </Card>
    </div>
  );
}