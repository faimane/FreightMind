import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Helmet } from "react-helmet";
import DeviceManager from "@/components/devices/DeviceManager";
import { Redirect, Link } from "wouter";
import { Loader2, ShieldCheck, ArrowRight, Lock } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";

// Login form schema
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function DeviceManagementPage() {
  const { user, isLoading, loginMutation } = useAuth();
  const [isLoginAttempted, setIsLoginAttempted] = useState(false);

  // Login form
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  // Login form submission
  const onLoginSubmit = (data: LoginFormValues) => {
    setIsLoginAttempted(true);
    loginMutation.mutate(data);
  };

  if (isLoading && !isLoginAttempted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) {
    return (
      <>
        <Helmet>
          <title>Device Management | FreightMind</title>
        </Helmet>
        <div className="container py-8 max-w-6xl">
          <h1 className="text-3xl font-bold mb-6">Device Management</h1>
          <p className="text-muted-foreground mb-8">
            Manage the devices that have access to your account. For security reasons, we track all devices
            that log into your account. Any unrecognized device will require verification via email.
          </p>
          <DeviceManager />
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Login Required | FreightMind</title>
      </Helmet>
      <div className="container mx-auto flex flex-col items-center justify-center min-h-screen px-4 py-8">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-primary/10 p-3 rounded-full">
              <Lock className="h-6 w-6 text-primary" />
            </div>
          </div>
          
          <Card className="border-0 shadow-lg">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-2xl font-bold">Authentication Required</CardTitle>
              <CardDescription>
                Please log in to access Device Management
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <Form {...loginForm}>
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <FormField
                    control={loginForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter your username" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Enter your password" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 mr-2" />
                    )}
                    Log In
                  </Button>
                </form>
              </Form>
              
              <div className="mt-4 text-center">
                <p className="text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <Link href="/auth" className="text-primary hover:underline inline-flex items-center">
                    Register here <ArrowRight className="h-3 w-3 ml-1" />
                  </Link>
                </p>
              </div>
            </CardContent>
            
            <CardFooter className="bg-muted/30 py-3 px-6 border-t">
              <p className="text-xs text-muted-foreground text-center w-full">
                Device management requires authentication for security purposes
              </p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
}