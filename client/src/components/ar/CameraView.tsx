import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { CameraIcon, CameraOffIcon, AlertCircleIcon } from 'lucide-react';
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Start the camera
  const startCamera = async () => {
    try {
      setLoading(true);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
        setPermissionDenied(false);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      
      if (error instanceof DOMException && 
          (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')) {
        setPermissionDenied(true);
        toast({
          title: 'Camera access denied',
          description: 'Please allow camera access to use this feature',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Camera error',
          description: 'Could not access your camera',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Stop the camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraActive(false);
    }
  };
  
  // Toggle camera on/off
  const toggleCamera = () => {
    if (cameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  };
  
  // Capture still image from the camera
  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas size to match video dimensions
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw the current video frame to the canvas
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert canvas content to data URL (base64 encoded image)
      const imageData = canvas.toDataURL('image/jpeg', 0.85);
      onCapture(imageData);
    }
  };
  
  // Start camera when component mounts
  useEffect(() => {
    startCamera();
    
    // Clean up - stop camera when component unmounts
    return () => {
      stopCamera();
    };
  }, []);
  
  // Handle guide toggle
  const handleGuideToggle = (checked: boolean) => {
    if (onShowGuidesChange) {
      onShowGuidesChange(checked);
    }
  };
  
  return (
    <div className="relative w-full flex flex-col">
      {/* Camera view */}
      <div className="relative aspect-video w-full bg-muted overflow-hidden rounded-md">
        {/* Video element for camera feed */}
        <video 
          ref={videoRef}
          className="w-full h-full object-cover"
          autoPlay
          playsInline
          muted
        />
        
        {/* Canvas for capturing still images (hidden) */}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Guides overlay */}
        {cameraActive && showGuides && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Center crosshair */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-20 h-20 border-2 border-white/50 rounded-md"></div>
            </div>
            
            {/* Rule of thirds grid */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/20"></div>
              <div className="border-r border-l border-b border-white/20"></div>
              <div className="border-l border-b border-white/20"></div>
              <div className="border-r border-b border-t border-white/20"></div>
              <div className="border-r border-l border-b border-t border-white/20"></div>
              <div className="border-l border-b border-t border-white/20"></div>
              <div className="border-r border-t border-white/20"></div>
              <div className="border-r border-l border-t border-white/20"></div>
              <div className="border-l border-t border-white/20"></div>
            </div>
          </div>
        )}
        
        {/* Loading state */}
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        )}
        
        {/* Permission denied message */}
        {permissionDenied && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 p-4 text-center">
            <AlertCircleIcon className="h-12 w-12 text-destructive mb-2" />
            <h3 className="text-lg font-semibold mb-1">Camera Access Denied</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Please allow camera access to use this feature.
              You may need to update your browser settings.
            </p>
            <Button onClick={startCamera}>Try Again</Button>
          </div>
        )}
        
        {/* Empty state when camera is not active */}
        {!cameraActive && !loading && !permissionDenied && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90">
            <CameraIcon className="h-12 w-12 text-muted-foreground mb-2" />
            <h3 className="text-lg font-semibold mb-1">Camera Inactive</h3>
            <p className="text-sm text-muted-foreground mb-4">
              The camera is currently turned off.
            </p>
            <Button onClick={startCamera}>Start Camera</Button>
          </div>
        )}
      </div>
      
      {/* Camera controls */}
      <div className="p-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Switch 
            id="camera-toggle" 
            checked={cameraActive} 
            onCheckedChange={toggleCamera} 
          />
          <Label htmlFor="camera-toggle">
            {cameraActive ? 'Camera On' : 'Camera Off'}
          </Label>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Switch 
              id="guides-toggle" 
              checked={showGuides} 
              onCheckedChange={handleGuideToggle}
              disabled={!cameraActive}
            />
            <Label htmlFor="guides-toggle">
              Show Guides
            </Label>
          </div>
          
          <Button 
            size="sm" 
            variant="default" 
            onClick={captureImage}
            disabled={!cameraActive}
          >
            <CameraIcon className="mr-2 h-4 w-4" /> Capture
          </Button>
        </div>
      </div>
    </div>
  );
}