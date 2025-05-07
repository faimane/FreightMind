import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { RefreshCw, Share, Download, Maximize2 } from 'lucide-react';
import Package3D from './Package3D';

interface ARPreviewProps {
  imageSource: string | null;
  packageDimensions: {
    width: number;
    height: number;
    depth: number;
  };
  rotation: number;
  scale: number;
  showMeasurements: boolean;
  onShowMeasurementsChange: (show: boolean) => void;
  onRotationChange: (rotation: number) => void;
  onScaleChange: (scale: number) => void;
}

/**
 * AR Preview component that displays the captured image with a 3D package overlaid
 */
export default function ARPreview({
  imageSource,
  packageDimensions,
  rotation,
  scale,
  showMeasurements,
  onShowMeasurementsChange,
  onRotationChange,
  onScaleChange
}: ARPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 50, y: 50 }); // Position in percentage
  const [isDragging, setIsDragging] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [fullScreen, setFullScreen] = useState(false);
  
  // Handle package repositioning by dragging
  const startDrag = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.preventDefault(); // Prevent default behavior like text selection
  };
  
  // Calculate new position during drag
  const onDrag = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;
    
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    
    // Get client coordinates based on event type
    let clientX, clientY;
    
    if ('touches' in e) {
      // Touch event
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      // Mouse event
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    // Calculate position as a percentage of container dimensions
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    
    // Clamp values to stay within the container
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));
    
    setPosition({ x: clampedX, y: clampedY });
  };
  
  // End drag operation
  const endDrag = () => {
    setIsDragging(false);
  };
  
  // Handle keyboard controls for fine adjustments
  const handleKeyDown = (e: KeyboardEvent) => {
    const step = 1;
    
    switch (e.key) {
      case 'ArrowLeft':
        onRotationChange((rotation - step + 360) % 360);
        break;
      case 'ArrowRight':
        onRotationChange((rotation + step) % 360);
        break;
      case 'ArrowUp':
        onScaleChange(Math.min(scale + 0.1, 2));
        break;
      case 'ArrowDown':
        onScaleChange(Math.max(scale - 0.1, 0.1));
        break;
    }
  };
  
  // Toggle fullscreen mode
  const toggleFullScreen = () => {
    setFullScreen(!fullScreen);
  };
  
  // Setup keyboard event listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [rotation, scale]);
  
  // Setup mouse/touch event listeners for drag operations
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => onDrag(e as any);
    const handleTouchMove = (e: TouchEvent) => onDrag(e as any);
    
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('mouseup', endDrag);
      document.addEventListener('touchend', endDrag);
    }
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('mouseup', endDrag);
      document.removeEventListener('touchend', endDrag);
    };
  }, [isDragging]);
  
  // Download the current preview as an image
  const downloadImage = () => {
    if (!containerRef.current) return;
    
    // Create a temporary canvas to render the preview
    const canvas = document.createElement('canvas');
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    
    canvas.width = rect.width;
    canvas.height = rect.height;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Create a new image for the background
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.src = imageSource || '';
    
    img.onload = () => {
      // Draw background image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Convert the 3D model to an image and draw it
      // Note: This is a simplified approach and may not capture 3D effects accurately
      // For better results, consider using a library like html2canvas
      const packageElement = container.querySelector('.scene');
      if (packageElement) {
        // Use html2canvas or a similar library here
        // For now, we'll just add a placeholder rectangle
        const packageX = (position.x / 100) * canvas.width;
        const packageY = (position.y / 100) * canvas.height;
        
        ctx.fillStyle = 'rgba(0, 100, 255, 0.5)';
        ctx.fillRect(
          packageX - 50,
          packageY - 50,
          packageDimensions.width * 2,
          packageDimensions.height * 2
        );
      }
      
      // Download the image
      const link = document.createElement('a');
      link.download = 'package-preview.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.8);
      link.click();
    };
  };
  
  // If no image is available, show a placeholder
  if (!imageSource) {
    return (
      <div className="flex flex-col items-center justify-center h-64 p-4 text-center">
        <p className="text-muted-foreground">
          No image captured. Please take a photo or upload an image first.
        </p>
        <Button className="mt-4" variant="outline">Return to Camera</Button>
      </div>
    );
  }
  
  return (
    <div className={`relative ${fullScreen ? 'fixed inset-0 z-50 bg-black' : ''}`}>
      {/* Preview container */}
      <div 
        ref={containerRef}
        className="relative aspect-video w-full bg-gray-800 overflow-hidden" 
        onMouseMove={isDragging ? onDrag : undefined}
        onTouchMove={isDragging ? onDrag : undefined}
      >
        {/* Background image */}
        <img 
          src={imageSource} 
          alt="Background" 
          className="w-full h-full object-cover"
        />
        
        {/* 3D package overlay */}
        <div 
          className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-move"
          style={{ 
            left: `${position.x}%`, 
            top: `${position.y}%`,
            touchAction: 'none'
          }}
          onMouseDown={startDrag}
          onTouchStart={startDrag}
        >
          <Package3D 
            dimensions={packageDimensions}
            rotation={rotation}
            scale={scale}
            showMeasurements={showMeasurements}
          />
        </div>
        
        {/* Instruction overlay */}
        <div className="absolute top-2 right-2 bg-black/70 text-white p-2 rounded-md text-xs max-w-xs">
          <p>Drag the package to position it. Use controls below to adjust rotation and scale.</p>
        </div>
      </div>
      
      {/* Controls */}
      {showControls && (
        <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-b-md">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8"
                onClick={() => onRotationChange((rotation + 45) % 360)}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
              <div className="flex flex-col gap-1 w-60">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Rotation: {rotation}°</span>
                  <span>Scale: {scale.toFixed(1)}x</span>
                </div>
                <div className="flex space-x-3">
                  <Slider
                    value={[rotation]}
                    min={0}
                    max={359}
                    step={1}
                    className="flex-1"
                    onValueChange={(value) => onRotationChange(value[0])}
                  />
                  <Slider
                    value={[scale * 10]}
                    min={1}
                    max={20}
                    step={1}
                    className="flex-1"
                    onValueChange={(value) => onScaleChange(value[0] / 10)}
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <Switch 
                  id="measurements-toggle"
                  checked={showMeasurements}
                  onCheckedChange={onShowMeasurementsChange}
                />
                <Label htmlFor="measurements-toggle" className="text-sm">
                  Measurements
                </Label>
              </div>
              
              <div className="flex space-x-1">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={downloadImage}>
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8">
                  <Share className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={toggleFullScreen}>
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}