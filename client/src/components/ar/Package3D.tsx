import React, { useRef, useState, useEffect } from 'react';
import { Package } from 'lucide-react';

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
 */
export default function Package3D({
  dimensions,
  rotation,
  scale,
  showMeasurements = true,
  className = "",
}: Package3DProps) {
  // Convert dimensions to pixel values with a scale factor
  const pixelScale = 1; // pixels per cm
  const width = dimensions.width * pixelScale * scale;
  const height = dimensions.height * pixelScale * scale;
  const depth = dimensions.depth * pixelScale * scale / 2; // Perspective depth
  
  return (
    <div
      className={`relative ${className}`}
      style={{
        transform: `rotateZ(${rotation}deg)`,
        transformStyle: 'preserve-3d',
        perspective: '800px',
        width: `${width}px`,
        height: `${height}px`,
      }}
    >
      {/* Front face - always visible */}
      <div
        className="absolute inset-0 border-2 border-primary bg-primary/30 backdrop-blur-sm flex items-center justify-center"
        style={{
          transform: 'translateZ(0)',
          width: `${width}px`,
          height: `${height}px`,
        }}
      >
        <Package className="text-primary h-8 w-8" />
      </div>
      
      {/* Top face */}
      <div
        className="absolute border-2 border-primary bg-primary/20 backdrop-blur-sm"
        style={{
          width: `${width}px`,
          height: `${depth * 2}px`, // Depth is shown as height here
          transform: `rotateX(-90deg) translateZ(${-depth}px)`,
          transformOrigin: 'top',
          top: 0,
          left: 0,
        }}
      />
      
      {/* Right face */}
      <div
        className="absolute border-2 border-primary bg-primary/20 backdrop-blur-sm"
        style={{
          width: `${depth * 2}px`, // Depth is shown as width here
          height: `${height}px`,
          transform: `rotateY(90deg) translateZ(${width - depth}px)`,
          transformOrigin: 'right',
          top: 0,
          right: 0,
        }}
      />
      
      {/* Shadow effect */}
      <div 
        className="absolute bg-black/30 blur-sm rounded-full"
        style={{
          width: `${width * 0.8}px`,
          height: `${depth * 0.8}px`,
          bottom: `-${depth * 0.5}px`,
          left: `${width * 0.1}px`,
          transform: 'rotateX(90deg)',
        }}
      />
      
      {/* Measurements */}
      {showMeasurements && (
        <>
          <div className="absolute -top-6 inset-x-0 flex justify-center text-xs text-white bg-black/70 py-1 px-2 rounded">
            Width: {dimensions.width}cm
          </div>
          <div 
            className="absolute flex items-center justify-center text-xs text-white bg-black/70 py-1 px-2 rounded"
            style={{
              transform: 'translateX(100%) rotateZ(90deg)',
              transformOrigin: 'top left',
              top: 0,
              left: `${width + 4}px`,
              width: `${height}px`,
            }}
          >
            Height: {dimensions.height}cm
          </div>
          <div 
            className="absolute flex items-center justify-center text-xs text-white bg-black/70 py-1 px-2 rounded"
            style={{
              bottom: `-${depth + 16}px`,
              left: 0,
              width: `${width}px`,
            }}
          >
            Depth: {dimensions.depth}cm
          </div>
        </>
      )}
    </div>
  );
}