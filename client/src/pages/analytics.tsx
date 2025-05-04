import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  LineChart,
  BarChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Loader2, TrendingUp, TrendingDown, Activity } from "lucide-react";

// Sample data for charts - in a real app this would come from API
const deliveryPerformanceData = [
  { month: "Jan", onTime: 45, delayed: 5 },
  { month: "Feb", onTime: 50, delayed: 8 },
  { month: "Mar", onTime: 42, delayed: 12 },
  { month: "Apr", onTime: 48, delayed: 4 },
  { month: "May", onTime: 55, delayed: 6 },
  { month: "Jun", onTime: 58, delayed: 2 },
];

const warehouseUsageData = [
  { warehouse: "East Coast", used: 8200, available: 1800 },
  { warehouse: "Central", used: 9750, available: 5250 },
  { warehouse: "West Coast", used: 10920, available: 1080 },
  { warehouse: "Southern", used: 4560, available: 3440 },
];

const shipmentTypeData = [
  { name: "Standard", value: 65 },
  { name: "Express", value: 25 },
  { name: "Priority", value: 10 },
];

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];

export default function Analytics() {
  const [timeFrame, setTimeFrame] = useState("6months");
  const { toast } = useToast();
  
  // In a real app, we would fetch data based on the selected timeframe
  const { isLoading, isError } = useQuery({
    queryKey: ['/api/dashboard'],
  });
  
  if (isError) {
    toast({
      title: "Error loading analytics",
      description: "Failed to load analytics data. Please try again later.",
      variant: "destructive",
    });
  }
  
  // Dashboard metrics for the analytics summary
  const metrics = {
    totalShipments: 245,
    deliveryPerformance: 92,
    averageDeliveryTime: 3.5,
    warehouseUtilization: 78,
    trend: {
      shipments: 'up',
      performance: 'up',
      deliveryTime: 'down', // Down is good for delivery time
      utilization: 'up'
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Review performance metrics and logistics analytics
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Select 
            value={timeFrame} 
            onValueChange={setTimeFrame}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Time frame" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="12months">Last 12 Months</SelectItem>
              <SelectItem value="ytd">Year To Date</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Total Shipments</p>
                <h3 className="text-2xl font-semibold mt-1">{metrics.totalShipments}</h3>
              </div>
              <div className={`p-2 rounded-full ${metrics.trend.shipments === 'up' ? 'bg-green-100' : 'bg-red-100'}`}>
                {metrics.trend.shipments === 'up' ? (
                  <TrendingUp className="h-5 w-5 text-green-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-600" />
                )}
              </div>
            </div>
            <div className="mt-2">
              <span className={`text-sm ${metrics.trend.shipments === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                8.2% {metrics.trend.shipments === 'up' ? 'increase' : 'decrease'}
              </span>
              <span className="text-sm text-muted-foreground ml-1">vs. previous period</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Delivery Performance</p>
                <h3 className="text-2xl font-semibold mt-1">{metrics.deliveryPerformance}%</h3>
              </div>
              <div className={`p-2 rounded-full ${metrics.trend.performance === 'up' ? 'bg-green-100' : 'bg-red-100'}`}>
                {metrics.trend.performance === 'up' ? (
                  <TrendingUp className="h-5 w-5 text-green-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-600" />
                )}
              </div>
            </div>
            <div className="mt-2">
              <span className={`text-sm ${metrics.trend.performance === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                2.5% {metrics.trend.performance === 'up' ? 'increase' : 'decrease'}
              </span>
              <span className="text-sm text-muted-foreground ml-1">vs. previous period</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Delivery Time</p>
                <h3 className="text-2xl font-semibold mt-1">{metrics.averageDeliveryTime} days</h3>
              </div>
              <div className={`p-2 rounded-full ${metrics.trend.deliveryTime === 'down' ? 'bg-green-100' : 'bg-red-100'}`}>
                {metrics.trend.deliveryTime === 'down' ? (
                  <TrendingDown className="h-5 w-5 text-green-600" />
                ) : (
                  <TrendingUp className="h-5 w-5 text-red-600" />
                )}
              </div>
            </div>
            <div className="mt-2">
              <span className={`text-sm ${metrics.trend.deliveryTime === 'down' ? 'text-green-600' : 'text-red-600'}`}>
                0.5 days {metrics.trend.deliveryTime === 'down' ? 'faster' : 'slower'}
              </span>
              <span className="text-sm text-muted-foreground ml-1">vs. previous period</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Warehouse Utilization</p>
                <h3 className="text-2xl font-semibold mt-1">{metrics.warehouseUtilization}%</h3>
              </div>
              <div className={`p-2 rounded-full ${metrics.trend.utilization === 'up' ? 'bg-green-100' : 'bg-red-100'}`}>
                {metrics.trend.utilization === 'up' ? (
                  <TrendingUp className="h-5 w-5 text-green-600" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-600" />
                )}
              </div>
            </div>
            <div className="mt-2">
              <span className={`text-sm ${metrics.trend.utilization === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                3.1% {metrics.trend.utilization === 'up' ? 'increase' : 'decrease'}
              </span>
              <span className="text-sm text-muted-foreground ml-1">vs. previous period</span>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="shipments">Shipments</TabsTrigger>
          <TabsTrigger value="warehouse">Warehouse</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Performance</CardTitle>
                <CardDescription>On-time vs. delayed deliveries</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={deliveryPerformanceData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="onTime" name="On Time" stackId="a" fill="var(--chart-2)" />
                      <Bar dataKey="delayed" name="Delayed" stackId="a" fill="var(--chart-3)" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Warehouse Utilization</CardTitle>
                <CardDescription>Space usage by warehouse</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={warehouseUsageData}
                      layout="vertical"
                      margin={{ top: 20, right: 30, left: 60, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="warehouse" type="category" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="used" name="Used Space (m³)" stackId="a" fill="var(--chart-1)" />
                      <Bar dataKey="available" name="Available Space (m³)" stackId="a" fill="var(--chart-4)" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Monthly Shipment Volume</CardTitle>
                <CardDescription>Number of shipments processed monthly</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { month: "Jan", shipments: 42 },
                        { month: "Feb", shipments: 50 },
                        { month: "Mar", shipments: 35 },
                        { month: "Apr", shipments: 45 },
                        { month: "May", shipments: 52 },
                        { month: "Jun", shipments: 58 },
                      ]}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="shipments" name="Shipments" stroke="var(--chart-1)" activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Shipment Types</CardTitle>
                <CardDescription>Distribution by type</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                {isLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={shipmentTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {shipmentTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="shipments">
          <Card>
            <CardHeader>
              <CardTitle>Shipment Analytics</CardTitle>
              <CardDescription>
                Detailed analysis of shipment patterns and performance
              </CardDescription>
            </CardHeader>
            <CardContent className="h-96 flex items-center justify-center">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                <h3 className="mt-4 text-lg font-medium">Shipment Analytics</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                  Detailed shipment analytics are being developed. Check back soon for insights on routes, costs, and performance.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="warehouse">
          <Card>
            <CardHeader>
              <CardTitle>Warehouse Analytics</CardTitle>
              <CardDescription>
                Space utilization and inventory turnover metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="h-96 flex items-center justify-center">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                <h3 className="mt-4 text-lg font-medium">Warehouse Analytics</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                  Detailed warehouse analytics are being developed. Check back soon for insights on space utilization, inventory turnover, and optimization opportunities.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>
                Key performance indicators and efficiency metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="h-96 flex items-center justify-center">
              <div className="text-center">
                <Activity className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                <h3 className="mt-4 text-lg font-medium">Performance Analytics</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                  Detailed performance analytics are being developed. Check back soon for insights on delivery times, accuracy, and service level metrics.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
