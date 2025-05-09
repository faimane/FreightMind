import { useState, useEffect } from "react";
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
import { useAuth, useGoogleLogin, useAppleLogin } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { 
  Loader2, 
  Shield, 
  Check, 
  Package, 
  ShieldCheck, 
  LockKeyhole, 
  Mail, 
  Star, 
  BadgeCheck, 
  Globe, 
  User, 
  Building2, 
  CloudCog, 
  Boxes,
  UserCircle,
  Languages
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { Badge } from "@/components/ui/badge";
import { useLanguage, languageLabels, Language, languageFlags } from "@/lib/language-context";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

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
  const { loginMutation, registerMutation, user, isLoading } = useAuth();
  const { handleGoogleLogin } = useGoogleLogin();
  const { handleAppleLogin } = useAppleLogin();
  const { currentLanguage, setLanguage, t } = useLanguage();
  
  // Handle invitation code if present in URL
  const [searchParams] = useState(new URLSearchParams(window.location.search));
  const invitationToken = searchParams.get('invitation');
  const invitedEmail = searchParams.get('email');
  const invitedRole = searchParams.get('role');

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
    // Include invitation token if available
    const registerData = {
      ...data,
      invitationToken: invitationToken || undefined,
    };
    
    // Log invitation data for debugging
    if (invitationToken) {
      console.log("Registering with invitation token:", {
        token: invitationToken,
        email: invitedEmail,
        role: invitedRole
      });
    }
    
    registerMutation.mutate(registerData);
  };
  
  // Set initial values for register form if we have invitation data
  useEffect(() => {
    // Log all URL parameters for debugging
    console.log("URL parameters detected:", {
      invitation: invitationToken,
      email: invitedEmail,
      role: invitedRole
    });
    
    if (invitedEmail) {
      console.log("Setting email in registration form:", invitedEmail);
      registerForm.setValue('email', invitedEmail);
      // Switch to register tab if we have an invitation
      setActiveTab("register");
      
      toast({
        title: "Invitation Detected",
        description: `You've been invited to join LogiTrack${invitedRole ? ` as ${invitedRole}` : ''}. Please complete your registration.`,
      });
    }
  }, [invitedEmail, invitedRole, registerForm, invitationToken]);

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
      } 
      // Check for deactivated account errors
      else if (error.message && error.message.includes("deactivated")) {
        toast({
          title: "Account Deactivated",
          description: "This account has been deactivated. Please contact support for assistance.",
          variant: "destructive",
          duration: 8000, // Show for longer (8 seconds)
        });
      }
      // Handle rate limiting errors
      else if (error.status === 429 || (error.message && error.message.includes("throttled"))) {
        toast({
          title: "Too Many Attempts",
          description: "Please wait a moment before trying to log in again.",
          variant: "destructive",
        });
      }
      else {
        toast({
          title: "Google Login Failed",
          description: error.message || "Could not sign in with Google. Please try again.",
          variant: "destructive",
        });
      }
    }
  };
  
  // Apple login handler
  const onAppleLogin = async () => {
    try {
      await handleAppleLogin();
    } catch (error: any) {
      console.error("Error during Apple login:", error);
      
      // Check if it's an unauthorized domain error
      if (error.originalError && error.originalError.code === 'auth/unauthorized-domain') {
        const currentDomain = window.location.hostname;
        toast({
          title: "Firebase Domain Not Authorized",
          description: `Add "${currentDomain}" to Firebase console → Authentication → Settings → Authorized domains`,
          variant: "destructive",
          duration: 10000, // Show for longer (10 seconds)
        });
      } 
      // Check for deactivated account errors
      else if (error.message && error.message.includes("deactivated")) {
        toast({
          title: "Account Deactivated",
          description: "This account has been deactivated. Please contact support for assistance.",
          variant: "destructive",
          duration: 8000, // Show for longer (8 seconds)
        });
      }
      // Handle rate limiting errors
      else if (error.status === 429 || (error.message && error.message.includes("throttled"))) {
        toast({
          title: "Too Many Attempts",
          description: "Please wait a moment before trying to log in again.",
          variant: "destructive",
        });
      }
      else {
        toast({
          title: "Apple Login Failed",
          description: error.message || "Could not sign in with Apple. Please try again.",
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
        {/* Language selector */}
        <div className="absolute top-4 right-4 z-10">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Languages className="h-4 w-4" />
                <span>{languageFlags[currentLanguage]} {languageLabels[currentLanguage]}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-[300px] overflow-y-auto">
              {(Object.keys(languageLabels) as Language[]).map((lang) => (
                <DropdownMenuItem 
                  key={lang} 
                  onClick={() => setLanguage(lang)}
                  className={`flex items-center gap-2 ${currentLanguage === lang ? 'bg-primary/10 font-medium' : ''}`}
                >
                  <span>{languageFlags[lang]}</span>
                  <span>{languageLabels[lang]}</span>
                  {currentLanguage === lang && (
                    <Check className="h-4 w-4 ml-2" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="container mx-auto px-4 py-8 md:py-16 flex flex-col md:flex-row min-h-screen items-center justify-center gap-8">
          {/* Left column - Hero Section */}
          <div className="hidden md:flex flex-col w-full md:w-1/2 max-w-xl">
            <div className="flex items-center mb-8">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-secondary/50 rounded-xl blur-sm opacity-70"></div>
                <div className="relative bg-gradient-to-r from-primary to-secondary rounded-xl p-3 shadow-lg">
                  <Boxes className="h-8 w-8 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  LogiTrack
                </h1>
                <p className="text-lg text-muted-foreground flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  Intelligent Logistics Management
                </p>
              </div>
            </div>
            
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-bold">Enterprise-Grade Logistics Platform</h2>
                <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 border-green-200 dark:border-green-800/30 gap-1">
                  <BadgeCheck className="h-3 w-3" />
                  <span className="text-[10px] font-medium">Trusted</span>
                </Badge>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-gradient-to-br from-primary/20 to-primary/5 p-3 rounded-xl">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">End-to-End Security</h3>
                    <p className="text-muted-foreground">Encrypted data transfers with SOC 2 compliance and advanced access controls</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-gradient-to-br from-blue-400/20 to-blue-400/5 p-3 rounded-xl">
                    <CloudCog className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Cloud-Native Infrastructure</h3>
                    <p className="text-muted-foreground">Modern architecture with 99.9% uptime and real-time data synchronization</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-gradient-to-br from-secondary/20 to-secondary/5 p-3 rounded-xl">
                    <Building2 className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Enterprise Integrations</h3>
                    <p className="text-muted-foreground">Connect with your existing ERP, WMS, and TMS systems for seamless operations</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-amber-500" />
                    <span className="font-medium text-sm">Customer Trust Score</span>
                  </div>
                  <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400 border-amber-200 dark:border-amber-800/30">
                    4.9/5
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-[11px] font-medium border-2 border-white dark:border-gray-800">MM</div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-[11px] font-medium border-2 border-white dark:border-gray-800">TS</div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white text-[11px] font-medium border-2 border-white dark:border-gray-800">JR</div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center text-white text-[11px] font-medium border-2 border-white dark:border-gray-800">KL</div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    <span className="font-medium">3,000+</span> clients use LogiTrack worldwide
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right column - Auth Forms */}
          <div className="w-full md:w-1/2 max-w-md">
            <Card className="shadow-2xl border-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-3xl overflow-hidden">
              <CardHeader className="pb-2 space-y-1">
                <div className="flex justify-center mb-3 md:hidden">
                  <div className="relative">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-secondary/50 rounded-xl blur-sm opacity-70"></div>
                    <div className="relative bg-gradient-to-r from-primary to-secondary rounded-xl p-2.5 shadow-lg">
                      <Boxes className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-center">
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    {t('auth.welcome_to_app', { app: 'LogiTrack' })}
                  </span>
                </CardTitle>
                <CardDescription className="text-center">
                  {t('auth.credentials_prompt')}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6 pt-4">
                <div className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-2 mb-2 shadow-sm border border-gray-200/30 dark:border-gray-700/30">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <span className="text-sm text-primary font-medium">{t('auth.secure_login')}</span>
                  <Badge className="bg-white/50 text-xs text-primary ml-1">{t('common.new')}</Badge>
                </div>
                
                <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-4 rounded-lg bg-gray-100 dark:bg-gray-800 p-1">
                    <TabsTrigger value="login" className="rounded-md font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950 data-[state=active]:shadow-sm">{t('auth.login')}</TabsTrigger>
                    <TabsTrigger value="register" className="rounded-md font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-gray-950 data-[state=active]:shadow-sm">{t('auth.register')}</TabsTrigger>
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
                              <FormLabel className="flex items-center gap-2 text-sm font-medium">
                                <UserCircle className="h-4 w-4 text-primary" />
                                {t('auth.username')}
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    placeholder={t('auth.enter_username')} 
                                    className="rounded-xl pl-10 border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 placeholder:text-gray-400 dark:placeholder:text-gray-600 focus-visible:ring-primary" 
                                    {...field} 
                                  />
                                  <User className="h-4 w-4 text-gray-400 dark:text-gray-600 absolute left-3 top-3" />
                                </div>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={loginForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2 text-sm font-medium">
                                <LockKeyhole className="h-4 w-4 text-primary" />
                                {t('auth.password')}
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="password" 
                                    placeholder={t('auth.enter_password')} 
                                    className="rounded-xl pl-10 border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 placeholder:text-gray-400 dark:placeholder:text-gray-600 focus-visible:ring-primary" 
                                    {...field} 
                                  />
                                  <Shield className="h-4 w-4 text-gray-400 dark:text-gray-600 absolute left-3 top-3" />
                                </div>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full rounded-xl font-medium shadow-lg mt-2 bg-gradient-to-r from-primary to-secondary border-0 text-white transition-all duration-200 hover:shadow-xl"
                          disabled={loginMutation.isPending || isLoading}
                        >
                          {loginMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              {t('auth.authenticating')}
                            </>
                          ) : (
                            <>
                              <span className="mr-1">{t('auth.sign_in_securely')}</span>
                            </>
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
                              <FormLabel className="flex items-center gap-2 text-sm font-medium">
                                <UserCircle className="h-4 w-4 text-primary" />
                                {t('auth.fullname')}
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    placeholder={t('auth.enter_fullname')} 
                                    className="rounded-xl pl-10 border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 placeholder:text-gray-400 dark:placeholder:text-gray-600 focus-visible:ring-primary" 
                                    {...field} 
                                  />
                                  <User className="h-4 w-4 text-gray-400 dark:text-gray-600 absolute left-3 top-3" />
                                </div>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registerForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2 text-sm font-medium">
                                <Mail className="h-4 w-4 text-primary" />
                                {t('auth.email')}
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="email" 
                                    placeholder={t('auth.enter_email')} 
                                    className="rounded-xl pl-10 border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 placeholder:text-gray-400 dark:placeholder:text-gray-600 focus-visible:ring-primary" 
                                    {...field} 
                                  />
                                  <Mail className="h-4 w-4 text-gray-400 dark:text-gray-600 absolute left-3 top-3" />
                                </div>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registerForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2 text-sm font-medium">
                                <UserCircle className="h-4 w-4 text-primary" />
                                {t('auth.username')}
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    placeholder={t('auth.enter_username')} 
                                    className="rounded-xl pl-10 border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 placeholder:text-gray-400 dark:placeholder:text-gray-600 focus-visible:ring-primary" 
                                    {...field} 
                                  />
                                  <User className="h-4 w-4 text-gray-400 dark:text-gray-600 absolute left-3 top-3" />
                                </div>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={registerForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2 text-sm font-medium">
                                <LockKeyhole className="h-4 w-4 text-primary" />
                                {t('auth.password')}
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="password" 
                                    placeholder={t('auth.enter_password')} 
                                    className="rounded-xl pl-10 border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 placeholder:text-gray-400 dark:placeholder:text-gray-600 focus-visible:ring-primary" 
                                    {...field} 
                                  />
                                  <Shield className="h-4 w-4 text-gray-400 dark:text-gray-600 absolute left-3 top-3" />
                                </div>
                              </FormControl>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full rounded-xl font-medium shadow-lg mt-2 bg-gradient-to-r from-primary/80 to-secondary/80 border-0 text-white/80 transition-all duration-200"
                          disabled={true}
                        >
                          {t('auth.create_secure_account')}
                        </Button>
                        <p className="text-center text-xs text-muted-foreground">{t('auth.registration_disabled')}</p>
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
                      {t('auth.or_continue_with')}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <Button
                    variant="outline"
                    className="w-full rounded-xl flex items-center justify-center gap-2 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm"
                    onClick={onGoogleLogin}
                  >
                    <FcGoogle className="h-4 w-4" /> 
                    <span className="font-medium">{t('auth.sign_in_with_google')}</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full rounded-xl flex items-center justify-center gap-2 bg-black text-white hover:bg-gray-800 border-black"
                    onClick={onAppleLogin}
                  >
                    <FaApple className="h-4 w-4" /> 
                    <span className="font-medium">{t('auth.sign_in_with_apple', 'Sign in with Apple')}</span>
                  </Button>
                </div>
              </CardContent>
              
              <CardFooter className="border-t border-gray-100 dark:border-gray-800 pt-4">
                <div className="w-full flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-1 bg-blue-50 dark:bg-blue-900/20 rounded-md mr-2">
                      <User className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {t('auth.demo_credentials')}: <span className="font-medium text-foreground">admin/admin123</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    <div className="flex items-center bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-2 py-1 rounded-full border border-green-100 dark:border-green-800/30">
                      <BadgeCheck className="h-3 w-3 mr-1" />
                      <span className="font-medium text-[10px]">{t('auth.verified_secure')}</span>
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