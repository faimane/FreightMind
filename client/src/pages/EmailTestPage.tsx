import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

export default function EmailTestPage() {
  const [formData, setFormData] = useState({
    email: '',
    recipientName: '',
    customerName: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const sendTestEmail = async (emailType: string) => {
    if (!formData.email) {
      toast({
        title: "Email Required",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest('POST', `/api/email/test/${emailType}`, formData);
      const result = await response.json();

      toast({
        title: "Email Sent Successfully",
        description: `${result.template} sent to ${formData.email}`,
      });
    } catch (error) {
      toast({
        title: "Email Send Failed",
        description: "Failed to send test email. Check console for details.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sendAllEmails = async () => {
    if (!formData.email) {
      toast({
        title: "Email Required",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest('POST', '/api/email/test/all', formData);
      const result = await response.json();

      toast({
        title: "Demo Complete",
        description: `All FreightMind email templates sent to ${formData.email}`,
      });
    } catch (error) {
      toast({
        title: "Demo Failed",
        description: "Failed to send demo emails. Check console for details.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">FreightMind Email System</h1>
        <p className="text-gray-600 dark:text-gray-300 mt-2">Test professional email templates with AWS SES integration</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Email Configuration</CardTitle>
          <CardDescription>
            Enter recipient details to test FreightMind's professional email templates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="test@example.com"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>
            <div>
              <Label htmlFor="recipientName">Recipient Name</Label>
              <Input
                id="recipientName"
                name="recipientName"
                placeholder="John Doe"
                value={formData.recipientName}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <Label htmlFor="customerName">Customer Name</Label>
              <Input
                id="customerName"
                name="customerName"
                placeholder="Acme Corp"
                value={formData.customerName}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="individual" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="individual">Individual Templates</TabsTrigger>
          <TabsTrigger value="demo">Complete Demo</TabsTrigger>
        </TabsList>

        <TabsContent value="individual" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>📧</span>
                  <span>Email Verification</span>
                </CardTitle>
                <CardDescription>
                  Professional welcome email with verification link
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => sendTestEmail('verification')}
                  disabled={isLoading}
                  className="w-full"
                >
                  Send Verification Email
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>🔒</span>
                  <span>Password Reset</span>
                </CardTitle>
                <CardDescription>
                  Secure password reset email with branded styling
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => sendTestEmail('password-reset')}
                  disabled={isLoading}
                  className="w-full"
                  variant="destructive"
                >
                  Send Password Reset
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>📦</span>
                  <span>Shipment Notification</span>
                </CardTitle>
                <CardDescription>
                  Real-time shipment updates with tracking information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => sendTestEmail('shipment-notification')}
                  disabled={isLoading}
                  className="w-full"
                  variant="outline"
                >
                  Send Shipment Update
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>🎉</span>
                  <span>Welcome Email</span>
                </CardTitle>
                <CardDescription>
                  Comprehensive welcome email with platform features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => sendTestEmail('welcome')}
                  disabled={isLoading}
                  className="w-full"
                  variant="secondary"
                >
                  Send Welcome Email
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="demo" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Complete Email Template Demo</CardTitle>
              <CardDescription>
                Send all FreightMind email templates to test the complete email experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Demo includes:</h3>
                <ul className="space-y-1 text-blue-800 text-sm">
                  <li>• Email verification with professional branding</li>
                  <li>• Password reset with security styling</li>
                  <li>• Shipment notification with tracking details</li>
                  <li>• Welcome email with platform overview</li>
                </ul>
              </div>
              
              <Button 
                onClick={sendAllEmails}
                disabled={isLoading}
                className="w-full"
                size="lg"
              >
                {isLoading ? 'Sending Demo Emails...' : 'Send Complete Email Demo'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>AWS SES Configuration</CardTitle>
          <CardDescription>
            Current email service status and configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <Label>Email Service</Label>
              <p className="text-gray-600 dark:text-gray-300">AWS SES v2 (eu-central-1)</p>
            </div>
            <div>
              <Label>From Address</Label>
              <p className="text-gray-600 dark:text-gray-300">support@freightmind.co</p>
            </div>
            <div>
              <Label>Template Engine</Label>
              <p className="text-gray-600 dark:text-gray-300">FreightMind Professional Templates</p>
            </div>
            <div>
              <Label>Mode</Label>
              <p className="text-gray-600">Sandbox (verified addresses only)</p>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-sm">
              <strong>Note:</strong> AWS SES is in sandbox mode. Emails can only be sent to verified addresses. 
              Request production access in AWS Console to send to any email address.
            </p>
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800 text-sm">
              <strong>Business Address:</strong> N Gould St Ste R, Sheridan, WY 82801 (Updated in all email templates)
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}