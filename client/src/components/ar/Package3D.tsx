import React from 'react';
import { cn } from '@/lib/utils';

interface Package3DProps {
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  rotation: number;
  scale: number;
  showMeasurements?: boolean;
  className?: string;
}

/**
 * A 3D package visualization component for AR preview
 * Uses CSS 3D transforms to create a box with the specified dimensions
 */
export default function Package3D({
  dimensions,
  rotation,
  scale,
  showMeasurements = true,
  className
}: Package3DProps) {
  // Scale factor to convert real-world cm to pixels
  // This is approximate and can be adjusted as needed
  const pixelsPerCm = 2.5 * scale;
  
  const width = dimensions.width * pixelsPerCm;
  const height = dimensions.height * pixelsPerCm;
  const depth = dimensions.depth * pixelsPerCm;
  
  // CSS 3D transform for the box rotation
  const transform = `
    rotateY(${rotation}deg)
    rotateX(5deg) 
    scale3d(${scale}, ${scale}, ${scale})
  `;
  
  // Generate a color based on the dimensions for visual variety
  // Different packages will have slightly different colors
  const hue = ((dimensions.width * dimensions.height * dimensions.depth) % 60) + 190;
  const boxColor = `hsla(${hue}, 70%, 50%, 0.8)`;
  const edgeColor = `hsla(${hue}, 90%, 30%, 1)`;
  
  // Styles for each face of the box
  const faceStyles = {
    // Front face
    front: {
      transform: `translateZ(${depth / 2}px)`,
      width: `${width}px`,
      height: `${height}px`,
      backgroundColor: boxColor,
      borderColor: edgeColor
    },
    // Back face
    back: {
      transform: `translateZ(${-depth / 2}px) rotateY(180deg)`,
      width: `${width}px`,
      height: `${height}px`,
      backgroundColor: boxColor,
      borderColor: edgeColor
    },
    // Top face
    top: {
      transform: `translateY(${-height / 2}px) rotateX(90deg)`,
      width: `${width}px`,
      height: `${depth}px`,
      backgroundColor: boxColor,
      borderColor: edgeColor
    },
    // Bottom face
    bottom: {
      transform: `translateY(${height / 2}px) rotateX(-90deg)`,
      width: `${width}px`,
      height: `${depth}px`,
      backgroundColor: boxColor,
      borderColor: edgeColor
    },
    // Right face
    right: {
      transform: `translateX(${width / 2}px) rotateY(90deg)`,
      width: `${depth}px`,
      height: `${height}px`,
      backgroundColor: boxColor,
      borderColor: edgeColor
    },
    // Left face
    left: {
      transform: `translateX(${-width / 2}px) rotateY(-90deg)`,
      width: `${depth}px`,
      height: `${height}px`,
      backgroundColor: boxColor,
      borderColor: edgeColor
    }
  };
  
  return (
    <div className={cn("relative", className)}>
      {/* 3D Scene container */}
      <div className="scene w-full h-full flex items-center justify-center perspective">
        <div
          className="box relative preserve-3d"
          style={{
            transform,
            width: `${width}px`,
            height: `${height}px`,
            transition: 'transform 0.3s ease'
          }}
        >
          {/* Box faces */}
          <div className="face front absolute border-2" style={faceStyles.front}></div>
          <div className="face back absolute border-2" style={faceStyles.back}></div>
          <div className="face top absolute border-2" style={faceStyles.top}></div>
          <div className="face bottom absolute border-2" style={faceStyles.bottom}></div>
          <div className="face right absolute border-2" style={faceStyles.right}></div>
          <div className="face left absolute border-2" style={faceStyles.left}></div>
        </div>
      </div>
      
      {/* Measurements */}
      {showMeasurements && (
        <div className="measurements absolute top-2 left-2 bg-black/70 text-white p-2 rounded-md text-xs">
          <div className="flex flex-col gap-1">
            <div className="flex justify-between">
              <span>Width:</span>
              <span className="font-medium">{dimensions.width} cm</span>
            </div>
            <div className="flex justify-between">
              <span>Height:</span>
              <span className="font-medium">{dimensions.height} cm</span>
            </div>
            <div className="flex justify-between">
              <span>Depth:</span>
              <span className="font-medium">{dimensions.depth} cm</span>
            </div>
            <div className="flex justify-between">
              <span>Volume:</span>
              <span className="font-medium">
                {(dimensions.width * dimensions.height * dimensions.depth / 1000).toFixed(2)} L
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}