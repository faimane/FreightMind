import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Truck, Lock, User, Mail } from "lucide-react";
import { useLocation } from "wouter";
import { signInWithGoogle } from "@/lib/firebase";
import { FcGoogle } from "react-icons/fc";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  companyName: z.string().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      fullName: "",
      companyName: "",
    },
  });

  const onLogin = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
        credentials: 'include',
      });

      if (response.ok) {
        // Force a page reload to ensure authentication state is updated
        window.location.href = "/";
      } else {
        const error = await response.json();
        toast({
          title: "Login Failed",
          description: error.message || "Invalid credentials",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Network error. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onRegister = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
        credentials: 'include',
      });

      if (response.ok) {
        toast({
          title: "Registration Successful",
          description: "Welcome to FreightMind!",
        });
        // Force a page reload to ensure authentication state is updated
        window.location.href = "/";
      } else {
        const error = await response.json();
        toast({
          title: "Registration Failed",
          description: error.message || "Registration failed",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: "Network error. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    
    // Run comprehensive diagnostic first
    await runAuthDiagnostic();
    
    try {
      const user = await signInWithGoogle();
      const idToken = await user.getIdToken();
      
      // Send the ID token to our backend for verification
      const response = await fetch("/api/auth/firebase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
        credentials: 'include',
      });

      if (response.ok) {
        toast({
          title: "Sign In Successful",
          description: "Welcome to FreightMind!",
        });
        // Force a page reload to ensure authentication state is updated
        window.location.href = "/";
      } else {
        const error = await response.json();
        toast({
          title: "Sign In Failed",
          description: error.message || "Google sign in failed",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      // Handle user cancellation gracefully
      if (error.code === 'auth/popup-closed-by-user') {
        return;
      }
      
      // Enhanced error analysis
      console.error('🔍 DETAILED ERROR ANALYSIS:');
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Full error object:', error);
      
      if (error.code === 'auth/internal-error') {
        console.error('🚨 CRITICAL: This indicates Firebase Console configuration issue');
        console.error('Check the diagnostic results above for specific issues');
      }
      
      toast({
        title: "Sign In Failed",
        description: "Check browser console for detailed diagnostic results.",
        variant: "destructive",
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Comprehensive Authentication Diagnostic
  const runAuthDiagnostic = async () => {
    console.log('🔧 COMPREHENSIVE AUTH DIAGNOSTIC');
    console.log('=====================================');
    
    const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
    
    console.log('📋 1. PROJECT VERIFICATION:');
    console.log('Project ID:', projectId);
    console.log('API Key:', apiKey?.substring(0, 15) + '...');
    
    // Test 1: Firebase Project Configuration
    try {
      console.log('\n🔍 2. TESTING FIREBASE PROJECT CONFIG:');
      const configUrl = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/config?key=${apiKey}`;
      const response = await fetch(configUrl);
      const config = await response.json();
      
      if (response.ok) {
        console.log('✅ Firebase project accessible');
        
        // Check Google provider
        const providers = config.signIn?.allowedProviders || [];
        const googleEnabled = providers.includes('google.com');
        
        console.log('Available sign-in providers:', providers);
        console.log('Google provider enabled:', googleEnabled ? '✅ YES' : '❌ NO - ISSUE FOUND!');
        
        if (!googleEnabled) {
          console.error('🚨 ROOT CAUSE IDENTIFIED:');
          console.error('Google provider is NOT ENABLED in Firebase Console');
          console.error('Solution: Firebase Console → Authentication → Sign-in method → Enable Google');
        }
        
        // Check OAuth settings
        if (config.oauth?.clientId) {
          console.log('OAuth Client ID configured:', config.oauth.clientId.substring(0, 15) + '...');
        } else {
          console.error('❌ OAuth Client ID missing in Firebase config');
        }
        
      } else {
        console.error('❌ Firebase project config failed');
        console.error('Error:', config);
        
        if (config.error?.code === 'INVALID_ARGUMENT') {
          console.error('🚨 ISSUE: API Key invalid or from wrong project');
        }
      }
    } catch (error) {
      console.error('❌ Firebase config test failed:', error);
    }
    
    // Test 2: Google OAuth Discovery
    try {
      console.log('\n🔍 3. TESTING GOOGLE OAUTH:');
      const discoveryResponse = await fetch('https://accounts.google.com/.well-known/openid_configuration');
      if (discoveryResponse.ok) {
        console.log('✅ Google OAuth service accessible');
      } else {
        console.error('❌ Google OAuth service unreachable');
      }
    } catch (error) {
      console.error('❌ Google OAuth test failed:', error);
    }
    
    console.log('\n📊 DIAGNOSTIC COMPLETE');
    console.log('Check results above for specific issues');
    console.log('=====================================\n');
  };

  return (
    <div className="min-h-screen from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4 bg-[#575757]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="flex items-center space-x-2">
              <Truck className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900 dark:text-white">FreightMind</span>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Smart Logistics Management Platform
          </p>
        </div>

        <Card className="border-0 shadow-xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl text-center">Welcome</CardTitle>
            <CardDescription className="text-center">
              Sign in to your account or create a new one
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="h-10 items-center justify-center rounded-md p-1 text-muted-foreground grid w-full grid-cols-2 mb-6 bg-[#002750]">
                <TabsTrigger value="login" className="bg-[#0d2250]">Sign In</TabsTrigger>
                <TabsTrigger value="register" className="bg-[#0d2250]">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4">
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                placeholder="Enter your username"
                                className="pl-10 bg-[#ffffff]"
                                {...field}
                              />
                            </div>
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
                            <div className="relative">
                              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                type="password"
                                placeholder="Enter your password"
                                className="pl-10 bg-[#ffffff]"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading || isGoogleLoading}>
                      {isLoading ? "Signing in..." : "Sign In"}
                    </Button>
                  </form>
                </Form>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={onGoogleSignIn}
                  disabled={isLoading || isGoogleLoading}
                >
                  <FcGoogle className="mr-2 h-4 w-4" />
                  {isGoogleLoading ? "Signing in..." : "Sign in with Google"}
                </Button>
                
                <div className="text-center">
                  <Link href="/forgot-password">
                    <Button variant="ghost" className="text-sm text-blue-600 hover:text-blue-800">
                      Forgot your password?
                    </Button>
                  </Link>
                </div>
              </TabsContent>

              <TabsContent value="register" className="space-y-4">
                <Form {...registerForm}>
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                    <FormField
                      control={registerForm.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                placeholder="Enter your full name"
                                className="pl-10 bg-[#ffffff]"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                placeholder="Choose a username"
                                className="pl-10 bg-[#ffffff]"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                type="email"
                                placeholder="Enter your email"
                                className="pl-10 bg-[#ffffff]"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="companyName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Name (Optional)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Truck className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                placeholder="Enter your company name"
                                className="pl-10 bg-[#ffffff]"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                type="password"
                                placeholder="Create a password"
                                className="pl-10 bg-[#ffffff]"
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading || isGoogleLoading}>
                      {isLoading ? "Creating account..." : "Sign Up"}
                    </Button>
                  </form>
                </Form>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={onGoogleSignIn}
                  disabled={isLoading || isGoogleLoading}
                >
                  <FcGoogle className="mr-2 h-4 w-4" />
                  {isGoogleLoading ? "Signing in..." : "Sign in with Google"}
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-sm text-gray-600 dark:text-gray-400">
          
          
          
        </div>
      </div>
    </div>
  );
}