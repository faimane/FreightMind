import React, { useRef, useState, useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { 
  ArrowLeft, Package, CameraIcon, 
  UploadCloud, RefreshCw, ZoomIn,
  ZoomOut, Move, Maximize2
} from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';

export default function ARPreview() {
  const [tab, setTab] = useState('camera');
  const [packageType, setPackageType] = useState('standard_box');
  const [dimensions, setDimensions] = useState({ width: 30, height: 20, depth: 20 });
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showGuides, setShowGuides] = useState(true);
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [imageSource, setImageSource] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Import our AR components
  const CameraView = React.lazy(() => import('@/components/ar/CameraView'));
  const ARPreview = React.lazy(() => import('@/components/ar/ARPreview'));
  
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
  
  // Stop camera when component unmounts or tab changes
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };
  
  // Start or stop camera based on selected tab
  useEffect(() => {
    if (tab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    
    return () => {
      stopCamera();
    };
  }, [tab]);
  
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
        
        // Convert canvas to image
        const imageData = canvas.toDataURL('image/png');
        setImageSource(imageData);
        setTab('preview'); // Switch to preview tab
        
        toast({
          title: "Image captured",
          description: "You can now place virtual packages"
        });
      }
    }
  };
  
  // Package dimensions presets
  const packagePresets = {
    small_box: { width: 20, height: 15, depth: 15 },
    standard_box: { width: 30, height: 20, depth: 20 },
    large_box: { width: 50, height: 40, depth: 30 },
    envelope: { width: 25, height: 15, depth: 1 },
    tube: { width: 10, height: 10, depth: 40 },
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
  
  // Handle rotation
  const handleRotationChange = (value: number[]) => {
    setRotation(value[0]);
  };
  
  // Handle scale
  const handleScaleChange = (value: number[]) => {
    setScale(value[0]);
  };
  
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
                          <div className="absolute inset-0 border-2 border-dashed border-yellow-400 opacity-50 pointer-events-none" />
                        )}
                      </>
                    )}
                  </div>
                  <div className="p-4 flex justify-between">
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="guides" 
                        checked={showGuides} 
                        onCheckedChange={setShowGuides}
                      />
                      <Label htmlFor="guides">Show placement guides</Label>
                    </div>
                    <Button variant="ghost" onClick={stopCamera}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Reset Camera
                    </Button>
                  </div>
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
                  <div className="relative aspect-video bg-black flex items-center justify-center">
                    {imageSource ? (
                      <>
                        <img 
                          src={imageSource} 
                          alt="Background" 
                          className="w-full h-full object-contain"
                        />
                        
                        {/* Virtual package visualization */}
                        <div 
                          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                          style={{
                            transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`
                          }}
                        >
                          {/* This div represents the 3D box/package */}
                          <div className="relative w-32 h-32" style={{
                            width: `${dimensions.width}px`,
                            height: `${dimensions.height}px`,
                          }}>
                            {/* Front face of box */}
                            <div className="absolute inset-0 border-2 border-primary bg-primary/20 backdrop-blur-sm flex items-center justify-center">
                              <Package className="text-primary h-8 w-8" />
                            </div>
                            
                            {/* Shadow effect */}
                            <div className="absolute -bottom-4 inset-x-0 h-4 bg-black/20 blur-sm rounded-full"></div>
                            
                            {/* Measurements */}
                            {showMeasurements && (
                              <>
                                <div className="absolute -top-6 inset-x-0 flex justify-center text-xs text-white bg-black/70 py-1 px-2 rounded">
                                  Width: {dimensions.width}cm
                                </div>
                                <div className="absolute -right-6 inset-y-0 flex items-center justify-center text-xs text-white bg-black/70 py-1 px-2 rounded transform rotate-90">
                                  Height: {dimensions.height}cm
                                </div>
                              </>
                            )}
                          </div>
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
                        id="measurements" 
                        checked={showMeasurements} 
                        onCheckedChange={setShowMeasurements}
                      />
                      <Label htmlFor="measurements">Show measurements</Label>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => setScale(Math.max(0.5, scale - 0.1))}>
                        <ZoomOut className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setScale(Math.min(2, scale + 0.1))}>
                        <ZoomIn className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setRotation((rotation + 45) % 360)}>
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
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
          
          {/* Canvas element for capturing frames */}
          <canvas ref={canvasRef} className="hidden" />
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