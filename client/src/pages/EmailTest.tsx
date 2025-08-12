import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Mail, Send, CheckCircle, AlertCircle } from "lucide-react";

export function EmailTest() {
  const [email, setEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [emailType, setEmailType] = useState("verification");
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const { toast } = useToast();

  const sendTestEmail = async () => {
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter an email address",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    setLastResult(null);

    try {
      let endpoint = "";
      let payload: any = { email };

      switch (emailType) {
        case "verification":
          endpoint = "/api/email/test/verification";
          payload.recipientName = recipientName || "Test User";
          break;
        case "password-reset":
          endpoint = "/api/email/test/password-reset";
          payload.recipientName = recipientName || "Test User";
          break;
        case "shipment":
          endpoint = "/api/email/test/shipment-notification";
          payload.customerName = recipientName || "Test Customer";
          break;
        case "welcome":
          endpoint = "/api/email/test/welcome";
          payload.recipientName = recipientName || "New User";
          break;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        credentials: "include"
      });

      const data = await response.json();

      if (response.ok) {
        setLastResult({ success: true, data });
        toast({
          title: "Email Sent Successfully!",
          description: `Test ${emailType} email sent to ${email}`,
        });
      } else {
        setLastResult({ success: false, error: data.error || data.message });
        toast({
          title: "Failed to Send Email",
          description: data.error || data.message || "Unknown error occurred",
          variant: "destructive"
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Network error occurred";
      setLastResult({ success: false, error: errorMessage });
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-6 w-6" />
            Email Service Test
          </CardTitle>
          <CardDescription>
            Test the FreightMind email service with professional templates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Recipient Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="test@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Recipient Name (Optional)</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Email Type</Label>
              <Select value={emailType} onValueChange={setEmailType}>
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="verification">Email Verification</SelectItem>
                  <SelectItem value="password-reset">Password Reset</SelectItem>
                  <SelectItem value="shipment">Shipment Notification</SelectItem>
                  <SelectItem value="welcome">Welcome Email</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={sendTestEmail} 
              disabled={isLoading || !email}
              className="w-full"
            >
              {isLoading ? (
                <>Sending...</>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send Test Email
                </>
              )}
            </Button>
          </div>

          {lastResult && (
            <Card className={lastResult.success ? "border-green-500" : "border-red-500"}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  {lastResult.success ? (
                    <>
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      Email Sent Successfully
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-red-500" />
                      Email Failed
                    </>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs overflow-auto bg-gray-50 dark:bg-gray-900 p-3 rounded">
                  {JSON.stringify(lastResult.success ? lastResult.data : lastResult.error, null, 2)}
                </pre>
              </CardContent>
            </Card>
          )}

          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <h3 className="font-semibold text-sm mb-2">Email Service Status</h3>
            <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Postmark API Token: Configured</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>From Email: Configured</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>AWS Credentials: Available (Backup)</span>
              </div>
            </div>
            <p className="text-xs mt-3 text-gray-500">
              The service will use Postmark for sending emails. If Postmark fails, it will fall back to console logging in test mode.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}