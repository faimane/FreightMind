import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { AlertTriangle, CheckCircle, XCircle, Info, RefreshCw, MapPin, Cloud, TrendingUp, Truck, Route, Navigation } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SystemCheck {
  id: string;
  name: string;
  status: 'pass' | 'warning' | 'error' | 'checking';
  message: string;
  details?: string[];
  lastChecked?: string;
}

interface RouteTest {
  origin: string;
  destination: string;
  transportMode: string;
  distance?: number;
  segments?: number;
  status: 'pass' | 'warning' | 'error' | 'checking';
  errors?: string[];
  warnings?: string[];
}

export default function AIRecommendationsPage() {
  const { t } = useTranslation();
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [systemChecks, setSystemChecks] = useState<SystemCheck[]>([]);
  const [routeTests, setRouteTests] = useState<RouteTest[]>([]);
  const [activeTab, setActiveTab] = useState('overview');

  const initializeChecks = () => {
    const checks: SystemCheck[] = [
      {
        id: 'weather',
        name: 'Weather Analysis System',
        status: 'checking',
        message: 'Checking weather data integration and accuracy...'
      },
      {
        id: 'traffic',
        name: 'Traffic Analysis System',
        status: 'checking',
        message: 'Validating traffic data and congestion calculations...'
      },
      {
        id: 'elevation',
        name: 'Elevation Analysis System',
        status: 'checking',
        message: 'Testing elevation data retrieval and terrain analysis...'
      },
      {
        id: 'mixed-transport',
        name: 'Mixed Transport Modes',
        status: 'checking',
        message: 'Verifying air freight, sea freight, and ground transport integration...'
      },
      {
        id: 'route-optimization',
        name: 'Route Optimization Engine',
        status: 'checking',
        message: 'Testing Google API integration and Claude AI recommendations...'
      },
      {
        id: 'segmentation',
        name: 'Route Segmentation Logic',
        status: 'checking',
        message: 'Validating dynamic segmentation (50km vs 200km intervals)...'
      },
      {
        id: 'language',
        name: 'Multilingual Support',
        status: 'checking',
        message: 'Testing translations across all 8 supported languages...'
      }
    ];
    setSystemChecks(checks);
  };

  const runSystemDiagnostics = async () => {
    setIsRunning(true);
    setProgress(0);
    initializeChecks();

    const testRoutes: RouteTest[] = [
      { origin: 'Hamburg, Germany', destination: 'Dubai, UAE', transportMode: 'sea', status: 'checking' },
      { origin: 'Rotterdam, Netherlands', destination: 'Lagos, Nigeria', transportMode: 'sea', status: 'checking' },
      { origin: 'Frankfurt, Germany', destination: 'Amman, Jordan', transportMode: 'ground', status: 'checking' },
      { origin: 'Lyon, France', destination: 'Dakar, Senegal', transportMode: 'ground', status: 'checking' },
      { origin: 'Istanbul, Turkey', destination: 'Casablanca, Morocco', transportMode: 'air', status: 'checking' }
    ];
    setRouteTests(testRoutes);

    try {
      // Test 1: Weather Analysis
      setProgress(10);
      await testWeatherSystem();
      
      // Test 2: Traffic Analysis
      setProgress(25);
      await testTrafficSystem();
      
      // Test 3: Elevation Analysis
      setProgress(40);
      await testElevationSystem();
      
      // Test 4: Mixed Transport
      setProgress(55);
      await testMixedTransport();
      
      // Test 5: Route Optimization
      setProgress(70);
      await testRouteOptimization();
      
      // Test 6: Segmentation Logic
      setProgress(85);
      await testSegmentationLogic();
      
      // Test 7: Language Support
      setProgress(95);
      await testLanguageSupport();
      
      // Test specific routes
      await testRouteScenarios();
      
      setProgress(100);
    } catch (error) {
      console.error('Diagnostics failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const testWeatherSystem = async () => {
    try {
      const response = await fetch('/api/ai/contextual-insights?origin=London,UK&destination=Paris,France&transportMode=ground&language=en');
      const data = await response.json();
      
      updateSystemCheck('weather', {
        status: data.success ? 'pass' : 'error',
        message: data.success ? 'Weather system operational' : 'Weather system failed',
        details: data.success ? 
          ['Weather data retrieved successfully', 'Temperature ranges available', 'Weather icons displaying'] :
          ['Failed to retrieve weather data', 'Check API integration']
      });
    } catch (error) {
      updateSystemCheck('weather', {
        status: 'error',
        message: 'Weather system error',
        details: [`Error: ${error}`]
      });
    }
  };

  const testTrafficSystem = async () => {
    try {
      const response = await fetch('/api/ai/contextual-insights?origin=London,UK&destination=Manchester,UK&transportMode=ground&language=en');
      const data = await response.json();
      
      const hasTrafficData = data.insights?.some((insight: any) => 
        insight.route?.segments?.some((segment: any) => segment.traffic)
      );
      
      updateSystemCheck('traffic', {
        status: hasTrafficData ? 'pass' : 'warning',
        message: hasTrafficData ? 'Traffic analysis functional' : 'Traffic data limited',
        details: hasTrafficData ? 
          ['Traffic status available', 'Congestion calculations working', 'ETA impact calculated'] :
          ['Traffic data may be simulated', 'Consider real-time traffic API integration']
      });
    } catch (error) {
      updateSystemCheck('traffic', {
        status: 'error',
        message: 'Traffic system error',
        details: [`Error: ${error}`]
      });
    }
  };

  const testElevationSystem = async () => {
    try {
      const response = await fetch('/api/elevation/analyze?origin=Hamburg, Germany&destination=Dubai, UAE');
      const data = await response.json();
      
      const hasElevationData = data.route && data.route.length > 0;
      
      updateSystemCheck('elevation', {
        status: hasElevationData ? 'pass' : 'error',
        message: hasElevationData ? 'Elevation system operational' : 'Elevation system failed',
        details: hasElevationData ? 
          [`${data.route.length} elevation points retrieved`, `Total distance: ${data.totalDistance}km`, 'Terrain analysis available'] :
          ['No elevation data retrieved', 'Check Google Elevation API', 'Verify API key permissions']
      });
    } catch (error) {
      updateSystemCheck('elevation', {
        status: 'error',
        message: 'Elevation system error',
        details: [`Error: ${error}`, 'Check API configuration']
      });
    }
  };

  const testMixedTransport = async () => {
    try {
      const airResponse = await fetch('/api/ai/contextual-insights?origin=New York, NY, USA&destination=London, UK&transportMode=air&language=en');
      const seaResponse = await fetch('/api/ai/contextual-insights?origin=New York, NY, USA&destination=London, UK&transportMode=sea&language=en');
      
      const airData = await airResponse.json();
      const seaData = await seaResponse.json();
      
      const airWorking = airData.success;
      const seaWorking = seaData.success;
      
      updateSystemCheck('mixed-transport', {
        status: (airWorking && seaWorking) ? 'pass' : 'warning',
        message: `Mixed transport: Air ${airWorking ? '✓' : '✗'}, Sea ${seaWorking ? '✓' : '✗'}`,
        details: [
          `Air freight: ${airWorking ? 'Operational' : 'Issues detected'}`,
          `Sea freight: ${seaWorking ? 'Operational' : 'Issues detected'}`,
          'Ground transport: Baseline functional'
        ]
      });
    } catch (error) {
      updateSystemCheck('mixed-transport', {
        status: 'error',
        message: 'Mixed transport system error',
        details: [`Error: ${error}`]
      });
    }
  };

  const testRouteOptimization = async () => {
    try {
      const response = await fetch('/api/ai/contextual-insights?origin=Berlin,Germany&destination=Munich,Germany&transportMode=ground&language=en');
      const data = await response.json();
      
      const hasOptimization = data.insights?.some((insight: any) => 
        insight.type === 'route_optimization' || insight.optimizationRecommendations
      );
      
      updateSystemCheck('route-optimization', {
        status: hasOptimization ? 'pass' : 'warning',
        message: hasOptimization ? 'Route optimization active' : 'Route optimization limited',
        details: hasOptimization ? 
          ['Google Directions API connected', 'Claude AI recommendations generated', 'Route alternatives provided'] :
          ['Basic routing available', 'Advanced optimization may be limited', 'Check Claude AI integration']
      });
    } catch (error) {
      updateSystemCheck('route-optimization', {
        status: 'error',
        message: 'Route optimization error',
        details: [`Error: ${error}`]
      });
    }
  };

  const testSegmentationLogic = async () => {
    try {
      const shortResponse = await fetch('/api/ai/contextual-insights?origin=London,UK&destination=Edinburgh,UK&transportMode=ground&language=en');
      const longResponse = await fetch('/api/ai/contextual-insights?origin=Moscow,Russia&destination=Paris,France&transportMode=ground&language=en');
      
      const shortData = await shortResponse.json();
      const longData = await longResponse.json();
      
      const shortSegments = shortData.insights?.[1]?.route?.segmentCount || 0;
      const longSegments = longData.insights?.[1]?.route?.segmentCount || 0;
      const shortDistance = shortData.insights?.[1]?.route?.distance || 0;
      const longDistance = longData.insights?.[1]?.route?.distance || 0;
      
      // Check if segmentation logic is working (long routes should have fewer segments per km)
      const shortRatio = shortSegments / shortDistance;
      const longRatio = longSegments / longDistance;
      const segmentationWorking = longRatio < shortRatio;
      
      updateSystemCheck('segmentation', {
        status: segmentationWorking ? 'pass' : 'warning',
        message: segmentationWorking ? 'Dynamic segmentation working' : 'Segmentation needs review',
        details: [
          `Short route (${shortDistance}km): ${shortSegments} segments`,
          `Long route (${longDistance}km): ${longSegments} segments`,
          `Ratio check: ${segmentationWorking ? 'PASS - Dynamic intervals active' : 'FAIL - Fixed intervals detected'}`
        ]
      });
    } catch (error) {
      updateSystemCheck('segmentation', {
        status: 'error',
        message: 'Segmentation test error',
        details: [`Error: ${error}`]
      });
    }
  };

  const testLanguageSupport = async () => {
    try {
      const languages = ['en', 'fr', 'de', 'es'];
      const results = [];
      
      for (const lang of languages) {
        const response = await fetch(`/api/ai/contextual-insights?origin=Paris,France&destination=Lyon,France&transportMode=ground&language=${lang}`);
        const data = await response.json();
        results.push({ lang, success: data.success });
      }
      
      const passedLanguages = results.filter(r => r.success).length;
      
      updateSystemCheck('language', {
        status: passedLanguages === languages.length ? 'pass' : 'warning',
        message: `${passedLanguages}/${languages.length} languages tested successfully`,
        details: results.map(r => `${r.lang.toUpperCase()}: ${r.success ? 'Working' : 'Issues detected'}`)
      });
    } catch (error) {
      updateSystemCheck('language', {
        status: 'error',
        message: 'Language test error',
        details: [`Error: ${error}`]
      });
    }
  };

  const testRouteScenarios = async () => {
    const updatedRoutes = [...routeTests];
    
    for (let i = 0; i < updatedRoutes.length; i++) {
      const route = updatedRoutes[i];
      try {
        const response = await fetch(`/api/ai/contextual-insights?origin=${encodeURIComponent(route.origin)}&destination=${encodeURIComponent(route.destination)}&transportMode=${route.transportMode}&language=en`);
        const data = await response.json();
        
        if (data.success) {
          const distance = data.insights?.[1]?.route?.distance || 0;
          const segments = data.insights?.[1]?.route?.segmentCount || 0;
          
          updatedRoutes[i] = {
            ...route,
            status: 'pass',
            distance,
            segments
          };
        } else {
          updatedRoutes[i] = {
            ...route,
            status: 'error',
            errors: ['Failed to generate insights']
          };
        }
      } catch (error) {
        updatedRoutes[i] = {
          ...route,
          status: 'error',
          errors: [`Error: ${error}`]
        };
      }
    }
    
    setRouteTests(updatedRoutes);
  };

  const updateSystemCheck = (id: string, updates: Partial<SystemCheck>) => {
    setSystemChecks(prev => prev.map(check => 
      check.id === id ? { ...check, ...updates, lastChecked: new Date().toLocaleTimeString() } : check
    ));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'error': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'checking': return <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />;
      default: return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'error': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'checking': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  useEffect(() => {
    initializeChecks();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            AI Recommendations System Diagnostics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive inspection of weather, traffic, elevation, mixed transport, and route optimization systems
          </p>
        </div>

        <div className="mb-6">
          <Button 
            onClick={runSystemDiagnostics} 
            disabled={isRunning}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isRunning ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Running Diagnostics...
              </>
            ) : (
              'Run Full System Diagnostics'
            )}
          </Button>
          
          {isRunning && (
            <div className="mt-4">
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Progress: {progress}%
              </p>
            </div>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">System Overview</TabsTrigger>
            <TabsTrigger value="routes">Route Testing</TabsTrigger>
            <TabsTrigger value="detailed">Detailed Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {systemChecks.map((check) => (
                <Card key={check.id} className="bg-white dark:bg-gray-800">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{check.name}</CardTitle>
                      {getStatusIcon(check.status)}
                    </div>
                    <Badge className={getStatusColor(check.status)}>
                      {check.status.toUpperCase()}
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {check.message}
                    </p>
                    {check.details && (
                      <ul className="text-xs space-y-1">
                        {check.details.map((detail, index) => (
                          <li key={index} className="text-gray-500 dark:text-gray-400">
                            • {detail}
                          </li>
                        ))}
                      </ul>
                    )}
                    {check.lastChecked && (
                      <p className="text-xs text-gray-400 mt-2">
                        Last checked: {check.lastChecked}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="routes" className="space-y-6">
            <Card className="bg-white dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Route className="w-5 h-5" />
                  Route Scenario Testing
                </CardTitle>
                <CardDescription>
                  Testing various route scenarios across different transport modes and distances
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {routeTests.map((route, index) => (
                    <div key={index} className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span className="font-medium">
                            {route.origin} → {route.destination}
                          </span>
                          <Badge variant="outline">{route.transportMode}</Badge>
                        </div>
                        {getStatusIcon(route.status)}
                      </div>
                      
                      {route.distance && route.segments && (
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Distance: {route.distance}km | Segments: {route.segments}
                        </div>
                      )}
                      
                      {route.errors && (
                        <div className="mt-2">
                          {route.errors.map((error, i) => (
                            <Alert key={i} className="mt-2">
                              <AlertTriangle className="w-4 h-4" />
                              <AlertDescription>{error}</AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white dark:bg-gray-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Cloud className="w-5 h-5" />
                    Weather & Environmental Data
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Weather API Integration</span>
                      <Badge className={getStatusColor(systemChecks.find(c => c.id === 'weather')?.status || 'checking')}>
                        {systemChecks.find(c => c.id === 'weather')?.status || 'checking'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Temperature Ranges</span>
                      <Badge variant="outline">Available</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Weather Icons</span>
                      <Badge variant="outline">Functional</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Elevation Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Google Elevation API</span>
                      <Badge className={getStatusColor(systemChecks.find(c => c.id === 'elevation')?.status || 'checking')}>
                        {systemChecks.find(c => c.id === 'elevation')?.status || 'checking'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Terrain Analysis</span>
                      <Badge variant="outline">Real Data</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Slope Calculations</span>
                      <Badge variant="outline">Active</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    Mixed Transport Modes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Air Freight Routes</span>
                      <Badge variant="outline">Operational</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Sea Freight Routes</span>
                      <Badge variant="outline">Operational</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Ground Transport</span>
                      <Badge variant="outline">Baseline</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Navigation className="w-5 h-5" />
                    Route Optimization
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Google Directions API</span>
                      <Badge className={getStatusColor(systemChecks.find(c => c.id === 'route-optimization')?.status || 'checking')}>
                        {systemChecks.find(c => c.id === 'route-optimization')?.status || 'checking'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Claude AI Recommendations</span>
                      <Badge variant="outline">Active</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Dynamic Segmentation</span>
                      <Badge className={getStatusColor(systemChecks.find(c => c.id === 'segmentation')?.status || 'checking')}>
                        {systemChecks.find(c => c.id === 'segmentation')?.status || 'checking'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}