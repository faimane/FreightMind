import React, { useRef, useState, useEffect } from 'react';
import { CameraIcon, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';

interface CameraViewProps {
  onCapture: (imageData: string) => void;
  showGuides?: boolean;
  onShowGuidesChange?: (show: boolean) => void;
}

/**
 * Camera view component for AR package preview
 * Handles camera access, showing the video feed, and capturing still images
 */
export default function CameraView({ 
  onCapture,
  showGuides = true,
  onShowGuidesChange
}: CameraViewProps) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Handle camera access
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        toast({
          title: "Camera activated",
          description: "Position your package in the view"
        });
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      toast({
        title: "Camera access failed",
        description: "Please check camera permissions and try again",
        variant: "destructive"
      });
    }
  };
  
  // Stop camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };
  
  // Start camera automatically when component mounts
  useEffect(() => {
    startCamera();
    
    // Cleanup when component unmounts
    return () => {
      stopCamera();
    };
  }, []);
  
  // Capture photo from camera
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw current video frame to canvas
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert canvas to image and call the callback
        const imageData = canvas.toDataURL('image/png');
        onCapture(imageData);
        
        toast({
          title: "Image captured",
          description: "Preview now available"
        });
      }
    }
  };
  
  return (
    <div className="w-full">
      <div className="relative aspect-video bg-black flex items-center justify-center">
        {!isCameraActive ? (
          <div className="text-center p-6">
            <CameraIcon className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-white">Camera not active</p>
            <Button 
              variant="outline" 
              onClick={startCamera} 
              className="mt-4 bg-primary text-white hover:bg-primary/90"
            >
              Start Camera
            </Button>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef}
              autoPlay 
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center">
              <Button 
                onClick={capturePhoto}
                size="lg"
                className="rounded-full h-14 w-14 p-0 flex items-center justify-center bg-white hover:bg-white/90 shadow-lg"
              >
                <div className="rounded-full h-10 w-10 border-2 border-primary" />
              </Button>
            </div>
            {showGuides && (
              <div className="absolute inset-0 border-2 border-dashed border-yellow-400 opacity-50 pointer-events-none flex items-center justify-center">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2/3 h-2/3 border-2 border-dashed border-yellow-400 opacity-70" />
                </div>
              </div>
            )}
          </>
        )}
      </div>
      
      <div className="p-4 flex justify-between">
        <div className="flex items-center space-x-2">
          <Switch 
            id="camera-guides" 
            checked={showGuides} 
            onCheckedChange={(value) => onShowGuidesChange?.(value)}
          />
          <Label htmlFor="camera-guides">Show placement guides</Label>
        </div>
        <Button variant="ghost" onClick={() => {
          stopCamera();
          setTimeout(startCamera, 500);
        }}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Reset Camera
        </Button>
      </div>
      
      {/* Hidden canvas element for capturing frames */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}