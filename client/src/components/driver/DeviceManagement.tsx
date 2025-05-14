import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import {
  AlertTriangle,
  Check,
  Tablet,
  Laptop,
  MoreHorizontal,
  Smartphone,
  Trash,
  X,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Schema for new device activation form
const newDeviceSchema = z.object({
  deviceName: z.string().min(3, 'Device name must be at least 3 characters'),
});

type NewDeviceFormValues = z.infer<typeof newDeviceSchema>;

interface Device {
  id: number;
  userId: number;
  deviceId: string;
  deviceName: string | null;
  deviceType: string | null;
  browserName: string | null;
  osName: string | null;
  isLocationTrackingEnabled: boolean;
  activationToken: string | null;
  activationTokenExpiry: string | null;
  activatedAt: string | null;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string | null;
}

export default function DeviceManagement() {
  const { toast } = useToast();
  const [activateDialogOpen, setActivateDialogOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);

  // Form for new device activation
  const form = useForm<NewDeviceFormValues>({
    resolver: zodResolver(newDeviceSchema),
    defaultValues: {
      deviceName: '',
    },
  });

  // Query to get all registered devices
  const { data: devicesData = { devices: [] }, isLoading: isLoadingDevices, error: devicesError } = useQuery({
    queryKey: ['/api/driver/devices'],
    retry: 1,
  });

  // Mutation to deactivate a device
  const deactivateDeviceMutation = useMutation({
    mutationFn: async (deviceId: string) => {
      const response = await fetch('/api/driver/deactivate-device', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceId }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to deactivate device');
      }
      
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Device deactivated',
        description: 'The device has been deactivated successfully.',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/driver/devices'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to deactivate device',
        variant: 'destructive',
      });
    },
  });

  // Mutation to activate a new device
  const activateDeviceMutation = useMutation({
    mutationFn: async (data: NewDeviceFormValues) => {
      // Generate a unique device ID
      const deviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      
      // Get browser and OS information
      const browserName = getBrowserName();
      const osName = getOSName();
      const deviceType = getDeviceType();
      
      const response = await fetch('/api/driver/activate-tracking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deviceId,
          deviceName: data.deviceName,
          deviceType,
          browserName,
          osName,
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to activate device');
      }
      
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Activation email sent',
        description: 'Please check your email to complete device activation.',
        variant: 'default',
      });
      setActivateDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/driver/devices'] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to activate device',
        variant: 'destructive',
      });
    },
  });

  // Handle form submission for new device
  const onSubmit = (data: NewDeviceFormValues) => {
    activateDeviceMutation.mutate(data);
  };

  // Helper function to determine device icon
  const getDeviceIcon = (deviceType: string | null) => {
    if (!deviceType) return <Tablet className="h-4 w-4" />;
    
    const type = deviceType.toLowerCase();
    if (type.includes('mobile') || type.includes('phone')) {
      return <Smartphone className="h-4 w-4" />;
    } else if (type.includes('laptop') || type.includes('desktop')) {
      return <Laptop className="h-4 w-4" />;
    } else {
      return <Tablet className="h-4 w-4" />;
    }
  };

  // Helper functions to get browser/OS info for the current device
  const getBrowserName = () => {
    const userAgent = navigator.userAgent;
    let browserName = "Unknown";
    
    if (userAgent.match(/chrome|chromium|crios/i)) {
      browserName = "Chrome";
    } else if (userAgent.match(/firefox|fxios/i)) {
      browserName = "Firefox";
    } else if (userAgent.match(/safari/i)) {
      browserName = "Safari";
    } else if (userAgent.match(/opr\//i)) {
      browserName = "Opera";
    } else if (userAgent.match(/edg/i)) {
      browserName = "Edge";
    }
    
    return browserName;
  };
  
  const getOSName = () => {
    const userAgent = navigator.userAgent;
    let osName = "Unknown";
    
    if (userAgent.match(/android/i)) {
      osName = "Android";
    } else if (userAgent.match(/iphone|ipad|ipod/i)) {
      osName = "iOS";
    } else if (userAgent.match(/windows/i)) {
      osName = "Windows";
    } else if (userAgent.match(/macintosh|mac os x/i)) {
      osName = "MacOS";
    } else if (userAgent.match(/linux/i)) {
      osName = "Linux";
    }
    
    return osName;
  };
  
  const getDeviceType = () => {
    const userAgent = navigator.userAgent;
    
    if (userAgent.match(/mobile|android|iphone|ipad|ipod/i)) {
      return "Mobile";
    } else if (userAgent.match(/tablet/i)) {
      return "Tablet";
    } else {
      return "Desktop";
    }
  };

  // Helper function to format date in a readable format
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  };

  if (devicesError) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Device Management</CardTitle>
          <CardDescription>Manage your location tracking devices</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center p-6">
          <div className="text-center">
            <AlertTriangle className="mx-auto h-10 w-10 text-red-500" />
            <h3 className="mt-2 text-lg font-semibold">Error loading devices</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {devicesError instanceof Error ? devicesError.message : 'Failed to load devices'}
            </p>
            <Button 
              className="mt-4"
              onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/driver/devices'] })}
            >
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Device Management</CardTitle>
        <CardDescription>Manage your location tracking devices</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoadingDevices ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <div>
            {(!devicesData?.devices || devicesData.devices.length === 0) ? (
              <div className="text-center p-6">
                <Tablet className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-lg font-semibold">No devices registered</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Register a device to enable location tracking
                </p>
              </div>
            ) : (
              <Table>
                <TableCaption>List of your registered devices</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Device</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Active</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {devicesData.devices.map((device: Device) => (
                    <TableRow key={device.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center space-x-2">
                          {getDeviceIcon(device.deviceType)}
                          <span>{device.deviceName || 'Unnamed Device'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {device.deviceType || 'Unknown'} 
                        <span className="text-xs text-muted-foreground block">
                          {device.osName && device.browserName 
                            ? `${device.osName}, ${device.browserName}` 
                            : device.osName || device.browserName || 'Unknown'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {device.isLocationTrackingEnabled ? (
                          <Badge variant="default" className="bg-green-500 text-white">
                            <Check className="mr-1 h-3 w-3" /> Active
                          </Badge>
                        ) : (
                          device.activationToken ? (
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                              Pending Activation
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-gray-100">
                              Inactive
                            </Badge>
                          )
                        )}
                      </TableCell>
                      <TableCell>{formatDate(device.lastActiveAt)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {device.isLocationTrackingEnabled && (
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => deactivateDeviceMutation.mutate(device.deviceId)}
                              >
                                <Trash className="mr-2 h-4 w-4" />
                                Deactivate Device
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedDevice(device);
                                // Other actions could be added here
                              }}
                            >
                              View Details
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end">
        <Dialog open={activateDialogOpen} onOpenChange={setActivateDialogOpen}>
          <DialogTrigger asChild>
            <Button>Register New Device</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Register New Device</DialogTitle>
              <DialogDescription>
                Enter a name for this device. An activation email will be sent to complete the setup.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="deviceName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Device Name</FormLabel>
                      <FormControl>
                        <Input placeholder="My Phone" {...field} />
                      </FormControl>
                      <FormDescription>
                        Choose a name that helps you identify this device easily.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setActivateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={activateDeviceMutation.isPending}
                  >
                    {activateDeviceMutation.isPending ? 'Registering...' : 'Register Device'}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}