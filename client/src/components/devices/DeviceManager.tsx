import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { 
  Laptop,
  Smartphone,
  Tablet,
  Server,
  Calendar,
  Check,
  XCircle,
  Loader2
} from 'lucide-react';

type Device = {
  id: number;
  deviceId: string;
  deviceName: string;
  deviceType: string;
  browser: string;
  os: string;
  ipAddress: string;
  isVerified: boolean;
  isCurrent: boolean;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
};

export default function DeviceManager() {
  const queryClient = useQueryClient();
  const [isVerificationRequested, setIsVerificationRequested] = useState(false);
  
  interface DeviceStatus {
    isVerified: boolean;
    deviceId: string;
    deviceName: string;
    deviceInfo?: {
      type: string;
      browser: string;
      os: string;
    };
  }

  // Fetch current device status
  const { data: deviceStatus, isLoading: isStatusLoading } = useQuery<DeviceStatus>({
    queryKey: ['/api/devices/status'],
    refetchOnWindowFocus: false,
    retry: 2,
  });
  
  // Fetch all user devices
  const { data: devices, isLoading: isDevicesLoading } = useQuery<Device[]>({
    queryKey: ['/api/devices'],
    refetchOnWindowFocus: false,
    retry: 2,
  });
  
  // Request device verification
  const verificationMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/devices/request-verification');
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: 'Verification email sent',
          description: 'Please check your email and click the link to verify this device.',
          variant: 'default',
        });
        setIsVerificationRequested(true);
      } else {
        toast({
          title: 'Failed to send verification email',
          description: data.message || 'Please try again later.',
          variant: 'destructive',
        });
      }
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to request device verification. Please try again.',
        variant: 'destructive',
      });
    },
  });
  
  // Remove device
  const removeDeviceMutation = useMutation({
    mutationFn: async (deviceId: string) => {
      const res = await apiRequest('DELETE', `/api/devices/${deviceId}`);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
      toast({
        title: 'Device removed',
        description: 'The device has been removed from your account.',
        variant: 'default',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: 'Failed to remove device. Please try again.',
        variant: 'destructive',
      });
    },
  });
  
  // Get device icon based on type
  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType?.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="h-6 w-6" />;
      case 'tablet':
        return <Tablet className="h-6 w-6" />;
      case 'desktop':
        return <Laptop className="h-6 w-6" />;
      default:
        return <Server className="h-6 w-6" />;
    }
  };
  
  // Format date to readable format
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };
  
  // Request verification for current device
  const handleRequestVerification = () => {
    verificationMutation.mutate();
  };
  
  // Remove a device
  const handleRemoveDevice = (deviceId: string) => {
    if (window.confirm('Are you sure you want to remove this device?')) {
      removeDeviceMutation.mutate(deviceId);
    }
  };
  
  const isLoading = isStatusLoading || isDevicesLoading;
  const isCurrentDeviceVerified = deviceStatus?.isVerified;
  
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Device Management</CardTitle>
        <CardDescription>
          Manage devices that are connected to your account.
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Link New Device Button (Always shown at the top) */}
            <div className="mb-6">
              <Button
                className="w-full flex items-center justify-center gap-2 py-6 text-base"
                onClick={handleRequestVerification}
                disabled={verificationMutation.isPending}
              >
                {verificationMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Laptop className="h-5 w-5" />
                )}
                <span>Link New Device</span>
              </Button>
              <p className="text-sm text-muted-foreground mt-2">
                Link a new device to your account by requesting a verification email. Follow the link in the email to verify the device.
              </p>
            </div>
            
            <Separator className="my-6" />
            
            {/* Current Device Section */}
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-2">Current Device</h3>
              {deviceStatus && (
                <div className="border rounded-lg p-4 flex items-start gap-4">
                  {getDeviceIcon(deviceStatus.deviceInfo?.type || 'unknown')}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">
                        {deviceStatus.deviceName || 'Unknown Device'}
                      </h4>
                      {isCurrentDeviceVerified ? (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          <Check className="h-3 w-3 mr-1" /> Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                          Unverified
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {deviceStatus.deviceInfo?.os} • {deviceStatus.deviceInfo?.browser}
                    </p>
                    
                    {!isCurrentDeviceVerified && (
                      <div className="mt-2">
                        <p className="text-sm text-muted-foreground mb-2">
                          This device hasn't been verified yet. Verify it to ensure secure access to your account.
                        </p>
                        <Button 
                          variant="default" 
                          size="sm" 
                          onClick={handleRequestVerification}
                          disabled={verificationMutation.isPending || isVerificationRequested}
                        >
                          {verificationMutation.isPending && (
                            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          )}
                          {isVerificationRequested 
                            ? "Verification email sent" 
                            : "Request Verification"}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <Separator className="my-4" />
            
            {/* Other Devices Section */}
            <div>
              <h3 className="text-lg font-medium mb-2">Your Devices</h3>
              {devices && devices.length > 0 ? (
                <div className="space-y-3">
                  {devices.map((device: Device) => (
                    <div key={device.id} className="border rounded-lg p-4 flex items-start gap-4">
                      {getDeviceIcon(device.deviceType)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium flex items-center">
                            {device.deviceName || 'Unknown Device'}
                            {device.isCurrent && (
                              <Badge variant="secondary" className="ml-2 text-xs">Current</Badge>
                            )}
                          </h4>
                          {device.isVerified ? (
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              <Check className="h-3 w-3 mr-1" /> Verified
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                              Unverified
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {device.os} • {device.browser}
                        </p>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <Calendar className="h-3 w-3 mr-1" />
                          Last login: {formatDate(device.lastLogin)}
                        </div>
                        
                        {!device.isCurrent && (
                          <div className="mt-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleRemoveDevice(device.deviceId)}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              disabled={removeDeviceMutation.isPending}
                            >
                              {removeDeviceMutation.isPending && (
                                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                              )}
                              <XCircle className="h-3 w-3 mr-1" />
                              Remove Device
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No other devices are currently linked to your account.
                </p>
              )}
            </div>
          </>
        )}
      </CardContent>
      
      <CardFooter className="text-sm text-muted-foreground border-t pt-6">
        <p>
          For security reasons, we keep track of devices used to access your account.
          Unrecognized devices will require verification via email.
        </p>
      </CardFooter>
    </Card>
  );
}