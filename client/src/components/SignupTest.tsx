import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Check, X, AlertCircle } from "lucide-react";

export function SignupTest() {
  const [isTestingSignup, setIsTestingSignup] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);
  const { toast } = useToast();

  const testSignupFlow = async () => {
    setIsTestingSignup(true);
    const results: any = {
      userCreation: false,
      sessionCreation: false,
      welcomeEmail: false,
      verificationEmail: false,
      errors: []
    };

    try {
      // Test user data
      const testUser = {
        username: `test_${Date.now()}`,
        email: `test_${Date.now()}@example.com`,
        password: 'TestPassword123!',
        fullName: 'Test User',
        companyName: 'Test Company'
      };

      // Attempt signup
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testUser),
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok) {
        results.userCreation = true;
        results.sessionCreation = !!data.id;
        
        // Check server logs for email status (would need an API endpoint to check this properly)
        results.welcomeEmail = "Check server logs";
        results.verificationEmail = "Check server logs";
        
        toast({
          title: "Signup Test Complete",
          description: `User ${testUser.username} created successfully!`,
        });
      } else {
        results.errors.push(data.message || "Signup failed");
      }
    } catch (error: any) {
      results.errors.push(error.message);
    }

    setTestResults(results);
    setIsTestingSignup(false);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Signup & Email Test</CardTitle>
        <CardDescription>
          Test the complete signup flow including email notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={testSignupFlow} 
          disabled={isTestingSignup}
          className="w-full"
        >
          {isTestingSignup ? "Testing..." : "Run Signup Test"}
        </Button>

        {testResults && (
          <div className="space-y-2 pt-4 border-t">
            <h3 className="font-semibold mb-2">Test Results:</h3>
            
            <div className="flex items-center gap-2">
              {testResults.userCreation ? 
                <Check className="h-4 w-4 text-green-500" /> : 
                <X className="h-4 w-4 text-red-500" />
              }
              <span>User Creation: {testResults.userCreation ? "Success" : "Failed"}</span>
            </div>

            <div className="flex items-center gap-2">
              {testResults.sessionCreation ? 
                <Check className="h-4 w-4 text-green-500" /> : 
                <X className="h-4 w-4 text-red-500" />
              }
              <span>Session Creation: {testResults.sessionCreation ? "Success" : "Failed"}</span>
            </div>

            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              <span>Welcome Email: {testResults.welcomeEmail}</span>
            </div>

            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              <span>Verification Email: {testResults.verificationEmail}</span>
            </div>

            {testResults.errors.length > 0 && (
              <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded">
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">Errors:</p>
                {testResults.errors.map((error: string, i: number) => (
                  <p key={i} className="text-sm text-red-600 dark:text-red-400">{error}</p>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-600 dark:text-blue-400">
            <strong>Note:</strong> Test emails to @example.com domains will be rejected by Postmark. 
            For production testing, use a real email address.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}