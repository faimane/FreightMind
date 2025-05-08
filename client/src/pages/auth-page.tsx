import { useState } from "react";
import { Helmet } from "react-helmet";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useGoogleLogin } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Loader2, Shield, Check, Package, ShieldCheck, LockKeyhole, Mail } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

// Login form schema
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Registration form schema
const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address"),
  fullName: z.string().min(1, "Full name is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<string>("login");
  const { toast } = useToast();
  const { loginMutation, user, isLoading } = useAuth();
  const { handleGoogleLogin } = useGoogleLogin();

  // Login form
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  // Register form
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      fullName: "",
    },
  });

  // Login form submission
  const onLoginSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data);
  };

  // Register form submission
  const onRegisterSubmit = (data: RegisterFormValues) => {
    toast({
      title: "Registration not implemented",
      description: "Registration is not implemented in this version. Please use the login form.",
    });
  };

  // Google login handler
  const onGoogleLogin = async () => {
    try {
      await handleGoogleLogin();
    } catch (error: any) {
      console.error("Error during Google login:", error);
      
      // Check if it's an unauthorized domain error
      if (error.originalError && error.originalError.code === 'auth/unauthorized-domain') {
        const currentDomain = window.location.hostname;
        toast({
          title: "Firebase Domain Not Authorized",
          description: `Add "${currentDomain}" to Firebase console → Authentication → Settings → Authorized domains`,
          variant: "destructive",
          duration: 10000, // Show for longer (10 seconds)
        });
      } else {
        toast({
          title: "Google Login Failed",
          description: error.message || "Could not sign in with Google. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  // If user is already logged in, redirect to home
  if (user) {
    return <Redirect to="/" />;
  }

  return (
    <>
      <Helmet>
        <title>Login | LogiTrack</title>
      </Helmet>
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container mx-auto px-4 py-8 md:py-16 flex flex-col md:flex-row min-h-screen items-center justify-center gap-8">
          {/* Left column - Hero Section */}
          <div className="hidden md:flex flex-col w-full md:w-1/2 max-w-xl">
            <div className="flex items-center mb-8">
              <div className="bg-primary rounded-xl p-3 mr-4 shadow-lg">
                <Package className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  LogiTrack
                </h1>
                <p className="text-lg text-muted-foreground">
                  Intelligent Logistics Management
                </p>
              </div>
            </div>
            
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-800">
              <h2 className="text-2xl font-bold mb-6">Trusted by supply chain professionals worldwide</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Secure Logistics Platform</h3>
                    <p className="text-muted-foreground">End-to-end encryption for all your shipment data with advanced security protocols</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-secondary/10 p-2 rounded-lg">
                    <Package className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Complete Visibility</h3>
                    <p className="text-muted-foreground">Track shipments, manage warehouses, and optimize routes from a single dashboard</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-accent/10 p-2 rounded-lg">
                    <Mail className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Intelligent Recommendations</h3>
                    <p className="text-muted-foreground">AI-powered suggestions for optimal shipping methods, routes, and inventory management</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-4">
                <div className="flex -space-x-2">
                  <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold ring-2 ring-white">JD</div>
                  <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-bold ring-2 ring-white">KL</div>
                  <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white text-sm font-bold ring-2 ring-white">MR</div>
                </div>
                <div className="text-sm text-muted-foreground">
                  Joined by <span className="font-medium text-foreground">2,500+</span> logistics professionals
                </div>
              </div>
            </div>
          </div>
          
          {/* Right column - Auth Forms */}
          <div className="w-full md:w-1/2 max-w-md">
            <Card className="shadow-2xl border-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-3xl overflow-hidden">
              <CardHeader className="pb-2 space-y-1">
                <div className="flex justify-center mb-2 md:hidden">
                  <div className="bg-primary rounded-xl p-2 mb-2">
                    <Package className="h-6 w-6 text-white" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-center">
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Welcome to LogiTrack
                  </span>
                </CardTitle>
                <CardDescription className="text-center">
                  Sign in to your logistics dashboard
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6 pt-4">
                <div className="flex items-center justify-center bg-primary/5 rounded-lg p-2 mb-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span className="text-sm text-primary font-medium">Secure authentication</span>
                  </div>
                </div>
                
                <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-4 rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
                    <TabsTrigger value="login" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950">Login</TabsTrigger>
                    <TabsTrigger value="register" className="rounded-md data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950">Register</TabsTrigger>
                  </TabsList>

                  {/* Login Tab */}
                  <TabsContent value="login">
                    <Form {...loginForm}>
                      <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                        <FormField
                          control={loginForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                Username
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="admin" className="rounded-lg" {...field} />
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
                              <FormLabel className="flex items-center gap-2">
                                <LockKeyhole className="h-4 w-4 text-muted-foreground" />
                                Password
                              </FormLabel>
                              <FormControl>
                                <Input type="password" placeholder="••••••••" className="rounded-lg" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full rounded-lg font-medium shadow-lg"
                          disabled={loginMutation.isPending || isLoading}
                        >
                          {loginMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Signing in...
                            </>
                          ) : (
                            "Sign In"
                          )}
                        </Button>
                      </form>
                    </Form>
                  </TabsContent>

                  {/* Register Tab */}
                  <TabsContent value="register">
                    <Form {...registerForm}>
                      <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                        <FormField
                          control={registerForm.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" className="rounded-lg" {...field} />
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
                                <Input type="email" placeholder="john@example.com" className="rounded-lg" {...field} />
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
                                <Input placeholder="johndoe" className="rounded-lg" {...field} />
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
                                <Input type="password" placeholder="••••••••" className="rounded-lg" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full rounded-lg font-medium shadow-lg"
                          disabled={true}
                        >
                          Create Account
                        </Button>
                      </form>
                    </Form>
                  </TabsContent>
                </Tabs>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-200 dark:border-gray-700" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white dark:bg-gray-900 px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <Button
                    variant="outline"
                    className="w-full rounded-lg flex items-center justify-center gap-2 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                    onClick={onGoogleLogin}
                  >
                    <FcGoogle className="h-5 w-5" /> 
                    <span className="font-medium">Sign in with Google</span>
                  </Button>
                  
                  <div className="p-3 bg-secondary/5 border border-secondary/10 rounded-lg text-xs">
                    <div className="flex items-center gap-2 mb-1">
                      <ShieldCheck className="h-4 w-4 text-secondary" />
                      <p className="font-medium">Firebase Domain: {window.location.hostname}</p>
                    </div>
                    <p className="text-muted-foreground">
                      For Google Sign-In, add this domain to Firebase authorized domains list.
                    </p>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="border-t border-gray-100 dark:border-gray-800 pt-4">
                <div className="w-full flex items-center justify-between">
                  <div className="flex items-center">
                    <Shield className="h-4 w-4 text-muted-foreground mr-2" />
                    <span className="text-xs text-muted-foreground">
                      Default: admin/admin123
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    <div className="flex items-center bg-secondary/10 px-2 py-1 rounded-full">
                      <Check className="h-3 w-3 text-secondary mr-1" />
                      <span className="text-secondary font-medium">Verified</span>
                    </div>
                  </div>
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}