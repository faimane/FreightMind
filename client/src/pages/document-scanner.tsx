import { Helmet } from 'react-helmet';
import ScannerComponent from '@/components/ocr/ScannerComponent';
import AppLayout from '@/components/layout/AppLayout';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { InfoIcon } from 'lucide-react';

export default function DocumentScanner() {
  return (
    <AppLayout>
      <Helmet>
        <title>Document Scanner - LogiTrack</title>
      </Helmet>
      
      <div className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Document Scanner</h1>
          <p className="text-muted-foreground">
            Use your device's camera or upload images to extract text from shipping documents.
          </p>
        </div>
        
        <Alert className="mb-6">
          <InfoIcon className="h-4 w-4" />
          <AlertDescription>
            This tool uses OCR (Optical Character Recognition) technology to extract text from images. 
            For best results, ensure good lighting and a clear image of the document.
          </AlertDescription>
        </Alert>
        
        <ScannerComponent />
        
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="bg-card p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold text-lg mb-2">Tips for Good Scans</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Ensure good lighting without glare on the document</li>
              <li>Hold the camera steady and center the document</li>
              <li>Make sure the text is in focus before capturing</li>
              <li>For multi-page documents, scan one page at a time</li>
              <li>Position your camera directly over the document (90° angle)</li>
            </ul>
          </div>
          
          <div className="bg-card p-6 rounded-lg shadow-sm">
            <h3 className="font-semibold text-lg mb-2">Scanner Uses</h3>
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