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
  Lock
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
                  <div className="grid md:grid-cols-2 gap-6">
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
                  <div className="grid md:grid-cols-2 gap-6">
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
        </div>
    </div>
  );
}