import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { apiRequest } from '@/lib/queryClient';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import {
  User,
  Settings,
  Mail,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  Camera,
  Save,
  Edit,
  Lock,
  CreditCard,
  AlertTriangle
} from 'lucide-react';

interface UserProfile {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  company?: string;
  position?: string;
  timezone?: string;
  language?: string;
  profileImageUrl?: string;
  bio?: string;
  createdAt?: string;
  lastLogin?: string;
}



export default function AccountSettingsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [unitSystemPref, setUnitSystemPref] = useState<string>('metric');

  // Fetch user profile
  const { data: userProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/user/profile'],
    queryFn: async () => {
      const response = await fetch('/api/user/profile', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch profile');
      return response.json();
    },
    refetchOnWindowFocus: true,
    staleTime: 0, // Always refetch when component mounts
  });

  // Fetch subscription status
  const { data: subscriptionStatus, isLoading: subscriptionLoading } = useQuery({
    queryKey: ['/api/subscription/status'],
    queryFn: async () => {
      const response = await fetch('/api/subscription/status', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch subscription status');
      return response.json();
    },
    refetchOnWindowFocus: true,
  });

  // Profile form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfile,
    setValue: setProfileValue
  } = useForm({
    defaultValues: userProfile
  });

  // Password form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
    watch
  } = useForm();

  // Profile image upload mutation
  const uploadProfileImage = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('profileImage', file);
      
      const response = await fetch('/api/user/upload-profile-image', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      if (!response.ok) throw new Error('Failed to upload image');
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Profile Image Updated",
        description: "Your profile image has been successfully updated",
      });
      // Force refresh the profile data
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });
      queryClient.refetchQueries({ queryKey: ['/api/user/profile'] });
      setProfileImage(null);
      setImagePreview(null);
    },
    onError: () => {
      toast({
        title: "Upload Failed",
        description: "Unable to upload profile image. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle image selection
  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle image upload
  const handleImageUpload = () => {
    if (profileImage) {
      uploadProfileImage.mutate(profileImage);
    }
  };

  // Update profile mutation
  const updateProfile = useMutation({
    mutationFn: async (data: Partial<UserProfile>) => {
      return await apiRequest('PUT', '/api/user/profile', data);
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your profile information has been successfully updated",
      });
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Unable to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update password mutation
  const updatePassword = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      return await apiRequest('PUT', '/api/user/password', data);
    },
    onSuccess: () => {
      toast({
        title: "Password Updated",
        description: "Your password has been successfully changed",
      });
      resetPassword();
    },
    onError: () => {
      toast({
        title: "Password Update Failed",
        description: "Unable to change password. Please check your current password.",
        variant: "destructive",
      });
    },
  });

  // Save unit system preference
  const saveUnitSystem = useMutation({
    mutationFn: async (system: string) => {
      return await apiRequest('PUT', '/api/user/profile', { unitSystem: system });
    },
    onSuccess: () => {
      toast({ title: "Preference Saved", description: "Unit system preference updated." });
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
    },
    onError: () => {
      toast({ title: "Save Failed", description: "Unable to save preference.", variant: "destructive" });
    },
  });

  // Cancel subscription mutation
  const cancelSubscription = useMutation({
    mutationFn: async (data: { cancelImmediately?: boolean; reason?: string }) => {
      return await apiRequest('POST', '/api/subscription/cancel', data);
    },
    onSuccess: (response) => {
      toast({
        title: "Subscription Cancelled",
        description: response.message,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/status'] });
    },
    onError: (error: any) => {
      toast({
        title: "Cancellation Failed",
        description: error.message || "Unable to cancel subscription. Please try again.",
        variant: "destructive",
      });
    },
  });

  

  const onProfileSubmit = (data: any) => {
    updateProfile.mutate(data);
  };

  const onPasswordSubmit = (data: any) => {
    if (data.newPassword !== data.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "New password and confirmation do not match",
        variant: "destructive",
      });
      return;
    }
    updatePassword.mutate({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword
    });
  };

  

  React.useEffect(() => {
    if (userProfile) {
      resetProfile(userProfile);
      if (userProfile.unitSystem) setUnitSystemPref(userProfile.unitSystem);
    }
  }, [userProfile, resetProfile]);

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 px-3 sm:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2 sm:gap-3">
            <Settings className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
            Account Settings
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Manage your account preferences and security settings
          </p>
        </div>
        <Badge variant="default" className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          Account Active
        </Badge>
      </div>

      {/* Profile Section */}
      <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-0">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Profile Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal information and profile details
                  </CardDescription>
                </div>
                <Button
                  variant={isEditing ? "outline" : "default"}
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  {isEditing ? 'Cancel' : 'Edit'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {profileLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                      <div className="h-10 bg-gray-200 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
                  {/* Avatar Section */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                    <div className="relative">
                      {imagePreview || userProfile?.profileImageUrl ? (
                        <img
                          src={imagePreview || userProfile?.profileImageUrl}
                          alt="Profile"
                          className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                          key={userProfile?.profileImageUrl + Date.now()} // Force re-render when URL changes
                          onLoad={() => console.log('Image loaded:', imagePreview || userProfile?.profileImageUrl)}
                          onError={(e) => {
                            console.error('Image failed to load:', imagePreview || userProfile?.profileImageUrl);
                            // If image fails to load, hide it and show initials fallback
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                          {userProfile?.fullName?.charAt(0) || userProfile?.username?.charAt(0) || 'U'}
                        </div>
                      )}
                      {/* Always show fallback that becomes visible when image fails */}
                      <div 
                        className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold absolute top-0 left-0"
                        style={{ display: (imagePreview || userProfile?.profileImageUrl) ? 'none' : 'flex' }}
                      >
                        {userProfile?.fullName?.charAt(0) || userProfile?.username?.charAt(0) || 'U'}
                      </div>
                      {isEditing && (
                        <div className="absolute -bottom-2 -right-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageSelect}
                            className="hidden"
                            id="profile-image-upload"
                          />
                          <label 
                            htmlFor="profile-image-upload"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-gray-100 hover:bg-gray-200 border border-gray-300 cursor-pointer transition-colors"
                          >
                            <Camera className="w-4 h-4 text-gray-600" />
                          </label>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">
                        {userProfile?.fullName || userProfile?.username}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{userProfile?.email}</p>
                      <p className="text-xs text-gray-400">
                        Member since {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                      {profileImage && (
                        <div className="mt-2 flex gap-2">
                          <Button
                            size="sm"
                            onClick={handleImageUpload}
                            disabled={uploadProfileImage.isPending}
                            className="text-xs"
                          >
                            {uploadProfileImage.isPending ? 'Uploading...' : 'Save Photo'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setProfileImage(null);
                              setImagePreview(null);
                            }}
                            className="text-xs"
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Personal Information */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        {...registerProfile('firstName')}
                        disabled={!isEditing}
                        placeholder="Enter your first name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        {...registerProfile('lastName')}
                        disabled={!isEditing}
                        placeholder="Enter your last name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        {...registerProfile('email')}
                        disabled={!isEditing}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        {...registerProfile('phone')}
                        disabled={!isEditing}
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="company">Company</Label>
                      <Input
                        id="company"
                        {...registerProfile('company')}
                        disabled={!isEditing}
                        placeholder="Enter your company name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="position">Position</Label>
                      <Input
                        id="position"
                        {...registerProfile('position')}
                        disabled={!isEditing}
                        placeholder="Enter your job title"
                      />
                    </div>
                  </div>

                  {/* Address & Bio */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="address" className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Address
                      </Label>
                      <Input
                        id="address"
                        {...registerProfile('address')}
                        disabled={!isEditing}
                        placeholder="Enter your address"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        {...registerProfile('bio')}
                        disabled={!isEditing}
                        placeholder="Tell us about yourself..."
                        rows={3}
                      />
                    </div>
                  </div>

                  {isEditing && (
                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        disabled={updateProfile.isPending}
                        className="flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsEditing(false);
                          resetProfile(userProfile);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </form>
              )}
            </CardContent>
          </Card>

          {/* Change Password Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Change Password
              </CardTitle>
              <CardDescription>
                Update your password to keep your account secure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showPassword ? "text" : "password"}
                      {...registerPassword('currentPassword', { required: 'Current password is required' })}
                      placeholder="Enter current password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  {passwordErrors.currentPassword && (
                    <p className="text-sm text-red-600">
                      {typeof passwordErrors.currentPassword.message === 'string' 
                        ? passwordErrors.currentPassword.message 
                        : 'Current password is required'}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    {...registerPassword('newPassword', { 
                      required: 'New password is required',
                      minLength: { value: 8, message: 'Password must be at least 8 characters' }
                    })}
                    placeholder="Enter new password"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-sm text-red-600">
                      {typeof passwordErrors.newPassword.message === 'string' 
                        ? passwordErrors.newPassword.message 
                        : 'New password is required'}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      {...registerPassword('confirmPassword', { 
                        required: 'Please confirm your password',
                        validate: value => value === watch('newPassword') || 'Passwords do not match'
                      })}
                      placeholder="Confirm new password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  {passwordErrors.confirmPassword && (
                    <p className="text-sm text-red-600">
                      {typeof passwordErrors.confirmPassword.message === 'string' 
                        ? passwordErrors.confirmPassword.message 
                        : 'Please confirm your password'}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={updatePassword.isPending}
                  className="flex items-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  {updatePassword.isPending ? 'Updating...' : 'Update Password'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Preferences Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Preferences
              </CardTitle>
              <CardDescription>
                Customize display units and regional settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="unitSystem">Unit System</Label>
                  <p className="text-xs text-gray-500">Affects distance, fuel consumption, and route calculations throughout the app</p>
                  <Select
                    value={unitSystemPref}
                    onValueChange={(val) => {
                      setUnitSystemPref(val);
                      saveUnitSystem.mutate(val);
                    }}
                  >
                    <SelectTrigger id="unitSystem" className="w-full sm:w-64">
                      <SelectValue placeholder="Select unit system" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="metric">Metric (km, L/100km)</SelectItem>
                      <SelectItem value="imperial">Imperial (miles, MPG)</SelectItem>
                    </SelectContent>
                  </Select>
                  {saveUnitSystem.isPending && (
                    <p className="text-xs text-gray-400">Saving…</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Subscription Management Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Subscription Management
              </CardTitle>
              <CardDescription>
                Manage your FreightMind subscription and billing settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              {subscriptionLoading ? (
                <div className="space-y-4">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ) : subscriptionStatus?.isSubscribed ? (
                <div className="space-y-6">
                  {/* Current Subscription Info */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900">
                          {subscriptionStatus.planName || 'Current Plan'}
                        </h3>
                        <Badge variant={
                          subscriptionStatus.subscriptionStatus === 'active' ? 'default' :
                          subscriptionStatus.subscriptionStatus === 'cancel_pending' ? 'destructive' :
                          'secondary'
                        }>
                          {subscriptionStatus.subscriptionStatus === 'active' ? 'Active' :
                           subscriptionStatus.subscriptionStatus === 'cancel_pending' ? 'Cancelling' :
                           subscriptionStatus.subscriptionStatus || 'Unknown'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        {subscriptionStatus.monthlyPrice ? 
                          `$${subscriptionStatus.monthlyPrice}/month` : 
                          'Monthly billing'
                        }
                      </p>
                      {subscriptionStatus.subscriptionStatus === 'cancel_pending' && (
                        <p className="text-sm text-orange-600">
                          Your subscription will end at the end of your current billing period
                        </p>
                      )}
                      {subscriptionStatus.nextBillingDate && (
                        <p className="text-xs text-gray-500">
                          Next billing: {new Date(subscriptionStatus.nextBillingDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    
                    {/* Cancel Subscription Button */}
                    {subscriptionStatus.subscriptionStatus === 'active' && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="destructive" size="sm" className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            Cancel Subscription
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Cancel Subscription</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to cancel your FreightMind subscription? 
                              You'll lose access to premium features like AI-powered route optimization, 
                              advanced analytics, and unlimited shipment tracking.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <h4 className="font-medium text-sm">When would you like to cancel?</h4>
                              <div className="space-y-2">
                                <label className="flex items-center space-x-2">
                                  <input type="radio" name="cancelTiming" value="period_end" defaultChecked />
                                  <span className="text-sm">At the end of my billing period (recommended)</span>
                                </label>
                                <label className="flex items-center space-x-2">
                                  <input type="radio" name="cancelTiming" value="immediately" />
                                  <span className="text-sm">Immediately (no refund)</span>
                                </label>
                              </div>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline">Keep My Subscription</Button>
                            <Button
                              variant="destructive"
                              onClick={() => {
                                const cancelImmediately = (document.querySelector('input[name="cancelTiming"]:checked') as HTMLInputElement)?.value === 'immediately';
                                cancelSubscription.mutate({ 
                                  cancelImmediately,
                                  reason: 'User initiated cancellation from settings page'
                                });
                              }}
                              disabled={cancelSubscription.isPending}
                            >
                              {cancelSubscription.isPending ? 'Cancelling...' : 'Yes, Cancel Subscription'}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>

                  <Separator />

                  {/* Subscription Features */}
                  {subscriptionStatus.features && subscriptionStatus.features.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Your Plan Includes:</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {subscriptionStatus.features.map((feature: string, index: number) => (
                          <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="font-medium text-gray-900 mb-2">No Active Subscription</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Upgrade to unlock premium logistics features and AI-powered insights
                  </p>
                  <Button className="w-full sm:w-auto">
                    View Subscription Plans
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* White Label Settings — Enterprise only */}
          {(userProfile?.subscriptionPlan === 'enterprise' || userProfile?.plan === 'enterprise') && (
            <WhiteLabelCard />
          )}
        </div>
    </div>
  );
}

function WhiteLabelCard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    companyName: '',
    logoUrl: '',
    primaryColor: '#0EA5E9',
    secondaryColor: '#F97316',
    customDomain: '',
  });
  const [formInitialized, setFormInitialized] = useState(false);

  const { data: config, isLoading } = useQuery({
    queryKey: ['/api/white-label/config'],
    queryFn: async () => {
      const r = await fetch('/api/white-label/config', { credentials: 'include' });
      if (!r.ok) throw new Error('Failed');
      return r.json();
    },
  });

  React.useEffect(() => {
    if (config && !formInitialized) {
      setForm({
        companyName: config.companyName ?? '',
        logoUrl: config.logoUrl ?? '',
        primaryColor: config.primaryColor ?? '#0EA5E9',
        secondaryColor: config.secondaryColor ?? '#F97316',
        customDomain: config.customDomain ?? '',
      });
      setFormInitialized(true);
    }
  }, [config, formInitialized]);

  const save = useMutation({
    mutationFn: async () => {
      const r = await fetch('/api/white-label/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error('Failed');
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/white-label/config'] });
      toast({ title: 'White Label settings saved!' });
    },
    onError: () => toast({ title: 'Failed to save', variant: 'destructive' }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-amber-500">◆</span>
          White Label
          <Badge className="bg-amber-500 text-white text-xs">Enterprise</Badge>
        </CardTitle>
        <CardDescription>
          Customize FreightMind with your own branding.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="animate-pulse space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-10 bg-gray-200 rounded" />)}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 block">Company Name</Label>
                <Input
                  value={form.companyName}
                  onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))}
                  placeholder="Acme Logistics"
                />
              </div>
              <div>
                <Label className="mb-1.5 block">Logo URL</Label>
                <Input
                  value={form.logoUrl}
                  onChange={e => setForm(f => ({ ...f, logoUrl: e.target.value }))}
                  placeholder="https://yourcompany.com/logo.png"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1.5 block">Primary Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))}
                    className="w-10 h-10 rounded cursor-pointer border border-gray-200"
                  />
                  <Input
                    value={form.primaryColor}
                    onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))}
                    className="font-mono text-sm"
                  />
                </div>
              </div>
              <div>
                <Label className="mb-1.5 block">Secondary Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={form.secondaryColor}
                    onChange={e => setForm(f => ({ ...f, secondaryColor: e.target.value }))}
                    className="w-10 h-10 rounded cursor-pointer border border-gray-200"
                  />
                  <Input
                    value={form.secondaryColor}
                    onChange={e => setForm(f => ({ ...f, secondaryColor: e.target.value }))}
                    className="font-mono text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label className="mb-1.5 block">Custom Domain</Label>
              <Input
                value={form.customDomain}
                onChange={e => setForm(f => ({ ...f, customDomain: e.target.value }))}
                placeholder="logistics.yourcompany.com"
              />
              <p className="text-xs text-gray-500 mt-1.5">
                Custom domain requires DNS configuration. Contact{' '}
                <a href="mailto:support@freightmind.co" className="text-blue-600 hover:underline">
                  support@freightmind.co
                </a>{' '}
                after saving.
              </p>
            </div>

            {/* Preview */}
            <div className="rounded-xl border border-gray-200 p-4 bg-gray-50">
              <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wider">Preview</p>
              <div className="flex items-center gap-3">
                {form.logoUrl ? (
                  <img src={form.logoUrl} alt="Logo" className="h-8 w-auto object-contain" onError={e => (e.currentTarget.style.display = 'none')} />
                ) : (
                  <div
                    className="w-8 h-8 rounded-lg"
                    style={{ background: form.primaryColor }}
                  />
                )}
                <div>
                  <p className="font-bold text-sm" style={{ color: form.primaryColor }}>
                    {form.companyName || 'Your Company Name'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {form.customDomain || 'your-domain.com'}
                  </p>
                </div>
                <div className="ml-auto">
                  <div className="h-2 w-16 rounded-full" style={{ background: form.secondaryColor }} />
                </div>
              </div>
            </div>

            <Button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="w-full sm:w-auto"
            >
              {save.isPending ? 'Saving...' : 'Save White Label Settings'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}