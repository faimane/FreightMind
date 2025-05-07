import React, { useRef, useState, Suspense } from 'react';
import { Link } from 'wouter';
import { 
  ArrowLeft, Package, CameraIcon, 
  UploadCloud, RefreshCw, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';

// Lazy load AR components
const CameraView = React.lazy(() => import('@/components/ar/CameraView'));
const ARPreview = React.lazy(() => import('@/components/ar/ARPreview'));

export default function ARPreviewPage() {
  const [tab, setTab] = useState('camera');
  const [packageType, setPackageType] = useState('standard_box');
  const [dimensions, setDimensions] = useState({ width: 30, height: 20, depth: 20 });
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showGuides, setShowGuides] = useState(true);
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [imageSource, setImageSource] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Package dimensions presets
  const packagePresets = {
    small_box: { width: 20, height: 15, depth: 15 },
    standard_box: { width: 30, height: 20, depth: 20 },
    large_box: { width: 50, height: 40, depth: 30 },
    envelope: { width: 25, height: 15, depth: 1 },
    tube: { width: 10, height: 10, depth: 40 },
  };
  
  // Handle image capture from camera
  const handleCaptureImage = (imageData: string) => {
    setImageSource(imageData);
    setTab('preview');
  };
  
  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageSource(e.target?.result as string);
        setTab('preview'); // Switch to preview tab after upload
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Update dimensions based on package type
  const handlePackageTypeChange = (value: string) => {
    setPackageType(value);
    if (value in packagePresets) {
      setDimensions(packagePresets[value as keyof typeof packagePresets]);
    }
  };
  
  // Change dimension values
  const handleDimensionChange = (dimension: 'width' | 'height' | 'depth', value: number) => {
    setDimensions(prev => ({
      ...prev,
      [dimension]: value
    }));
  };
  
  // Handle rotation slider changes
  const handleRotationChange = (value: number[]) => {
    setRotation(value[0]);
  };
  
  // Handle scale slider changes
  const handleScaleChange = (value: number[]) => {
    setScale(value[0]);
  };
  
  // Set exact rotation value for the 3D preview component
  const setExactRotation = (value: number) => {
    setRotation(value);
  };
  
  // Set exact scale value for the 3D preview component
  const setExactScale = (value: number) => {
    setScale(value);
  };
  
  // Loading fallback
  const LoadingFallback = () => (
    <div className="h-64 flex flex-col items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
      <p className="text-sm text-muted-foreground">Loading component...</p>
    </div>
  );
  
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/shipments">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Shipments
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Augmented Reality Package Preview</h1>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content area */}
        <div className="lg:col-span-2">
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle>Package Visualization</CardTitle>
              <CardDescription>
                Visualize your package in real-world environment
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs value={tab} onValueChange={setTab} className="w-full">
                <div className="px-4">
                  <TabsList className="w-full grid grid-cols-3">
                    <TabsTrigger value="camera">Live Camera</TabsTrigger>
                    <TabsTrigger value="upload">Upload Image</TabsTrigger>
                    <TabsTrigger value="preview">Preview</TabsTrigger>
                  </TabsList>
                </div>
                
                {/* Camera Tab Content */}
                <TabsContent value="camera" className="m-0">
                  <Suspense fallback={<LoadingFallback />}>
                    <CameraView 
                      onCapture={handleCaptureImage}
                      showGuides={showGuides}
                      onShowGuidesChange={setShowGuides}
                    />
                  </Suspense>
                </TabsContent>
                
                {/* Upload Tab Content */}
                <TabsContent value="upload" className="m-0">
                  <div className="border-4 border-dashed border-border rounded-lg m-4 p-6 flex flex-col items-center justify-center text-center h-[300px]">
                    <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Upload Background Image</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Drag & drop an image here, or click to browse
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <Button 
                      onClick={() => fileInputRef.current?.click()}
                      variant="outline"
                    >
                      Select Image
                    </Button>
                  </div>
                </TabsContent>
                
                {/* Preview Tab Content */}
                <TabsContent value="preview" className="m-0">
                  <Suspense fallback={<LoadingFallback />}>
                    <ARPreview 
                      imageSource={imageSource}
                      packageDimensions={dimensions}
                      rotation={rotation}
                      scale={scale}
                      showMeasurements={showMeasurements}
                      onShowMeasurementsChange={setShowMeasurements}
                      onRotationChange={setExactRotation}
                      onScaleChange={setExactScale}
                    />
                  </Suspense>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="flex justify-between">
              {tab === 'preview' && imageSource && (
                <>
                  <Button variant="outline" onClick={() => {
                    setImageSource(null);
                    setTab('camera');
                  }}>
                    Take New Photo
                  </Button>
                  <Button>Save and Share</Button>
                </>
              )}
            </CardFooter>
          </Card>
        </div>
        
        {/* Settings sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Package Settings</CardTitle>
              <CardDescription>
                Configure package type and dimensions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Package Type Selector */}
              <div className="space-y-2">
                <Label htmlFor="package-type">Package Type</Label>
                <Select 
                  value={packageType} 
                  onValueChange={handlePackageTypeChange}
                >
                  <SelectTrigger id="package-type">
                    <SelectValue placeholder="Select package type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small_box">Small Box</SelectItem>
                    <SelectItem value="standard_box">Standard Box</SelectItem>
                    <SelectItem value="large_box">Large Box</SelectItem>
                    <SelectItem value="envelope">Envelope/Flat Package</SelectItem>
                    <SelectItem value="tube">Tube/Cylindrical</SelectItem>
                    <SelectItem value="custom">Custom Dimensions</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Separator />
              
              {/* Dimensions Controls */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Dimensions (cm)</h3>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="width">Width</Label>
                    <span className="text-sm text-muted-foreground">{dimensions.width} cm</span>
                  </div>
                  <Slider
                    id="width"
                    value={[dimensions.width]}
                    min={1}
                    max={100}
                    step={1}
                    onValueChange={(value) => handleDimensionChange('width', value[0])}
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="height">Height</Label>
                    <span className="text-sm text-muted-foreground">{dimensions.height} cm</span>
                  </div>
                  <Slider
                    id="height"
                    value={[dimensions.height]}
                    min={1}
                    max={100}
                    step={1}
                    onValueChange={(value) => handleDimensionChange('height', value[0])}
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="depth">Depth</Label>
                    <span className="text-sm text-muted-foreground">{dimensions.depth} cm</span>
                  </div>
                  <Slider
                    id="depth"
                    value={[dimensions.depth]}
                    min={1}
                    max={100}
                    step={1}
                    onValueChange={(value) => handleDimensionChange('depth', value[0])}
                  />
                </div>
              </div>
              
              <Separator />
              
              {/* Transformation Controls */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Placement</h3>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="scale">Scale</Label>
                    <span className="text-sm text-muted-foreground">{scale.toFixed(1)}x</span>
                  </div>
                  <Slider
                    id="scale"
                    value={[scale]}
                    min={0.1}
                    max={2}
                    step={0.1}
                    onValueChange={handleScaleChange}
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="rotation">Rotation</Label>
                    <span className="text-sm text-muted-foreground">{rotation}°</span>
                  </div>
                  <Slider
                    id="rotation"
                    value={[rotation]}
                    min={0}
                    max={359}
                    step={1}
                    onValueChange={handleRotationChange}
                  />
                </div>
              </div>
              
              <Separator />
              
              {/* Additional Settings */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="visualization">3D Visualization</Label>
                    <p className="text-sm text-muted-foreground">
                      Show package in 3D
                    </p>
                  </div>
                  <Switch id="visualization" defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="lighting">Lighting Effects</Label>
                    <p className="text-sm text-muted-foreground">
                      Show shadows and reflections
                    </p>
                  </div>
                  <Switch id="lighting" defaultChecked />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}