import React, { useState, useRef } from 'react';
import { ZoomIn, ZoomOut, RefreshCw, Move, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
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
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 50, y: 50 }); // center position in %
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Handle mouse/touch movement for package positioning
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Constrain to container boundaries
    const newX = Math.max(10, Math.min(90, x));
    const newY = Math.max(10, Math.min(90, y));
    
    setPosition({ x: newX, y: newY });
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  return (
    <div className="w-full">
      <div 
        ref={containerRef}
        className={`relative aspect-video bg-black flex items-center justify-center ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {imageSource ? (
          <>
            <img 
              src={imageSource} 
              alt="Background" 
              className="w-full h-full object-contain"
            />
            
            {/* Virtual package visualization */}
            <div 
              className="absolute transform -translate-x-1/2 -translate-y-1/2"
              style={{
                top: `${position.y}%`,
                left: `${position.x}%`,
                cursor: isDragging ? 'grabbing' : 'grab',
              }}
            >
              <Package3D
                dimensions={packageDimensions}
                rotation={rotation}
                scale={scale}
                showMeasurements={showMeasurements}
              />
            </div>
          </>
        ) : (
          <div className="text-center p-6">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p className="text-white">No image captured yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Capture an image from camera or upload one
            </p>
          </div>
        )}
      </div>
      
      <div className="p-4 flex justify-between">
        <div className="flex items-center space-x-2">
          <Switch 
            id="preview-measurements" 
            checked={showMeasurements} 
            onCheckedChange={onShowMeasurementsChange}
          />
          <Label htmlFor="preview-measurements">Show measurements</Label>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onScaleChange(Math.max(0.5, scale - 0.1))}
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onScaleChange(Math.min(2, scale + 0.1))}
            title="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onRotationChange((rotation + 45) % 360)}
            title="Rotate package"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setPosition({ x: 50, y: 50 })}
            title="Center package"
          >
            <Move className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}