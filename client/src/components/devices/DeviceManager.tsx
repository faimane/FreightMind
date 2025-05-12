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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { 
  Laptop,
  Smartphone,
  Tablet,
  Server,
  Calendar,
  Check,
  XCircle,
  Loader2,
  Mail,
  AlertCircle,
  InfoIcon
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
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogStatus, setDialogStatus] = useState<'info' | 'success' | 'error' | 'loading'>('info');
  const [email, setEmail] = useState('');
  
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
    mutationFn: async (emailAddress: string) => {
      setDialogStatus('loading');
      const res = await apiRequest('POST', '/api/devices/request-verification', { email: emailAddress });
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setDialogStatus('success');
        toast({
          title: 'Verification email sent',
          description: 'Please check your email and click the link to verify this device.',
          variant: 'default',
        });
        setIsVerificationRequested(true);
      } else {
        setDialogStatus('error');
        toast({
          title: 'Failed to send verification email',
          description: data.message || 'Please try again later.',
          variant: 'destructive',
        });
      }
    },
    onError: (error) => {
      setDialogStatus('error');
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
    setDialogStatus('info');
    setIsDialogOpen(true);
  };
  
  // Handle dialog confirmation
  const handleConfirmVerification = () => {
    if (!email || !email.includes('@')) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address',
        variant: 'destructive',
      });
      return;
    }
    
    verificationMutation.mutate(email);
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
      
      {/* Device Linking Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {dialogStatus === 'info' && <InfoIcon className="h-5 w-5 text-primary" />}
              {dialogStatus === 'loading' && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
              {dialogStatus === 'success' && <Check className="h-5 w-5 text-green-500" />}
              {dialogStatus === 'error' && <AlertCircle className="h-5 w-5 text-destructive" />}
              
              {dialogStatus === 'info' && "Link New Device"}
              {dialogStatus === 'loading' && "Sending Verification..."}
              {dialogStatus === 'success' && "Verification Email Sent"}
              {dialogStatus === 'error' && "Verification Failed"}
            </DialogTitle>
            
            <DialogDescription>
              {dialogStatus === 'info' && (
                <span>
                  We'll send a verification link to your email address. 
                  Click the link to verify and link this device to your account.
                </span>
              )}
              {dialogStatus === 'loading' && (
                <span>Please wait while we send a verification email...</span>
              )}
              {dialogStatus === 'success' && (
                <span>
                  The verification email has been sent to your registered email address.
                  Please check your inbox (and spam folder) and click the link to verify this device.
                </span>
              )}
              {dialogStatus === 'error' && (
                <span>
                  There was a problem sending the verification email.
                  Please try again or contact support if the issue persists.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-4">
            {dialogStatus === 'info' && (
              <>
                <div className="mb-4">
                  <label htmlFor="email" className="block text-sm font-medium mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="email"
                      id="email"
                      className="w-full pl-10 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="Enter your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    We'll send a verification link to this email
                  </p>
                </div>
                
                <div className="p-4 bg-muted rounded-lg text-sm">
                  <div className="flex items-center mb-2 font-medium">
                    <Mail className="h-4 w-4 mr-2 text-primary" />
                    What happens next:
                  </div>
                  <ul className="space-y-2 ml-6 list-disc">
                    <li>We'll send a verification email to the address you provided</li>
                    <li>Click the link in the email to verify this device</li>
                    <li>Once verified, this device will be linked to your account</li>
                    <li>You'll have secure access from this device without additional verification</li>
                  </ul>
                </div>
              </>
            )}
            
            {dialogStatus === 'success' && (
              <div className="p-4 bg-green-50 border border-green-100 rounded-lg text-sm">
                <p className="flex items-center text-green-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Verification request processed successfully!
                </p>
                <p className="mt-2 text-green-600 font-medium">
                  TEST MODE ACTIVE: Verification link is available in the server console
                </p>
                <p className="mt-1 text-green-600 text-xs">
                  Ask an administrator to provide you with the verification link from the server logs. Look for the section "DEVICE VERIFICATION LINK" in the console output.
                </p>
              </div>
            )}
            
            {dialogStatus === 'error' && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-lg text-sm">
                <p className="flex items-center text-red-700">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Error processing verification request
                </p>
                <p className="mt-1 text-red-600 text-xs">
                  Please try again or contact support for assistance.
                </p>
              </div>
            )}
          </div>
          
          <DialogFooter>
            {dialogStatus === 'info' && (
              <>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleConfirmVerification}>
                  Send Verification Email
                </Button>
              </>
            )}
            
            {dialogStatus === 'loading' && (
              <Button disabled>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending...
              </Button>
            )}
            
            {dialogStatus === 'success' && (
              <Button onClick={() => setIsDialogOpen(false)}>
                Close
              </Button>
            )}
            
            {dialogStatus === 'error' && (
              <>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={handleConfirmVerification}>
                  Try Again
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}