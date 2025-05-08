import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Loader2, 
  Search, 
  Trash, 
  Edit, 
  UserPlus, 
  Shield, 
  ShieldCheck, 
  AlertCircle,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// Form validation schema for adding a new user
const userFormSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  role: z.enum(["admin", "warehouse_staff", "driver", "user"], {
    required_error: "Please select a role",
  }),
});

type UserFormValues = z.infer<typeof userFormSchema>;

// Demo function to handle user creation with toast integration
const createUser = async (data: UserFormValues, toast: any) => {
  // In a real application, this would make an API call to create the user
  console.log("Creating user:", data);
  
  // Send welcome email using the Mailgun API
  try {
    const response = await fetch('/api/demo/send-welcome-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: data.email,
        username: data.username,
        fullName: data.fullName,
        role: data.role
      }),
    });
    
    if (response.ok) {
      const result = await response.json();
      
      // Show success toast notification
      toast({
        title: "User Created Successfully",
        description: `User ${data.username} has been created.`,
        variant: "success",
      });
      
      // Second toast with email info
      toast({
        title: "Email Status",
        description: `Welcome email for ${data.email} has been queued. Note: Due to Mailgun limitations in sandbox mode, delivery may be restricted to authorized recipients.`,
        variant: "info",
        duration: 8000,
      });
      
      if (result.note) {
        // Show any additional information returned from the API
        toast({
          title: "Important Note",
          description: result.note,
          variant: "default",
          duration: 8000,
        });
      }
    } else {
      const error = await response.text();
      console.error("Error sending welcome email:", error);
      
      toast({
        title: "User Created with Warning",
        description: `User ${data.username} was created successfully, but the welcome email could not be sent.`,
        variant: "warning",
      });
    }
  } catch (error) {
    console.error("Error creating user:", error);
    
    toast({
      title: "Email Error",
      description: `User created but there was a problem with the welcome email service. Mailgun connection may need verification.`,
      variant: "destructive",
    });
  }
  
  return { ...data, id: Date.now(), isDeleted: false };
};

// Demo data
const demoUsers = [
  {
    id: 1,
    username: "admin",
    email: "admin@logitrack.com",
    fullName: "Admin User",
    role: "admin",
    isDeleted: false,
  },
  {
    id: 2,
    username: "sarah",
    email: "sarah@warehouse.com",
    fullName: "Sarah Johnson",
    role: "warehouse_staff",
    isDeleted: false,
  },
  {
    id: 3,
    username: "michael",
    email: "michael@client.com",
    fullName: "Michael Brown",
    role: "user",
    isDeleted: false,
  },
  {
    id: 4,
    username: "johndoe",
    email: "john@driver.com",
    fullName: "John Doe",
    role: "driver",
    isDeleted: false,
  },
  {
    id: 5,
    username: "deactivated",
    email: "deactivated@example.com",
    fullName: "Deactivated Account",
    role: "user",
    isDeleted: true,
  },
];

export default function UsersPreviewPage() {
  const [search, setSearch] = useState<string>("");
  const [users, setUsers] = useState(demoUsers);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  
  // Initialize form
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: "",
      fullName: "",
      email: "",
      password: "",
      role: "user",
    },
  });
  
  // Handle form submission
  const onSubmit = async (data: UserFormValues) => {
    try {
      const newUser = await createUser(data, toast);
      // Add the new user to the users array
      setUsers(prev => [...prev, {
        id: Date.now(),
        username: data.username,
        fullName: data.fullName,
        email: data.email,
        role: data.role,
        isDeleted: false
      }]);
      setOpen(false);
      form.reset();
    } catch (error) {
      console.error("Error in form submission:", error);
      toast({
        title: "Error",
        description: "There was an error creating the user. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  // Filter users based on search term
  const filteredUsers = users.filter(user => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      user.username.toLowerCase().includes(searchLower) ||
      user.fullName.toLowerCase().includes(searchLower) ||
      user.email.toLowerCase().includes(searchLower) ||
      user.role.toLowerCase().includes(searchLower)
    );
  });
  
  return (
    <div className="container px-4 py-6 mx-auto">
      <div className="flex items-center mb-6">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mr-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <h2 className="text-xl font-semibold">Design Preview Only</h2>
      </div>

      <div className="relative mb-8 rounded-xl bg-gradient-to-r from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 border border-gray-200 dark:border-gray-800 p-6 shadow-lg overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
        <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-gradient-to-tr from-primary/10 to-secondary/10 rounded-full blur-3xl"></div>
        
        <div className="relative">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            User Management
          </h1>
          <div className="flex items-center gap-2">
            <p className="text-muted-foreground">
              Secure account management and authorization system
            </p>
            <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:border-green-800/30 dark:text-green-400 flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" />
              <span>Protected</span>
            </Badge>
          </div>
        </div>
      </div>
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
            <Input
              type="search"
              placeholder="Search users..."
              className="pl-8 w-[300px]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex space-x-2">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add User
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Add New User</DialogTitle>
                  <DialogDescription>
                    Create a new user account. All users automatically become administrators by default.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input placeholder="johndoe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input placeholder="john@example.com" type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input placeholder="••••••••" type="password" {...field} />
                          </FormControl>
                          <FormDescription>
                            Password must contain at least 6 characters, including one uppercase letter and one number.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>User Role</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="warehouse_staff">Warehouse Staff</SelectItem>
                              <SelectItem value="driver">Driver</SelectItem>
                              <SelectItem value="user">Regular User</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            This defines what permissions and access the user will have.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button type="submit">Create User</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        <Card className="relative overflow-hidden border-gray-200 dark:border-gray-700 shadow-md">
          <div className="absolute inset-0 bg-gradient-to-r from-gray-50/50 to-white/50 dark:from-gray-900/50 dark:to-gray-800/50"></div>
          <CardContent className="p-0 relative">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers?.length > 0 ? (
                    filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.username}</TableCell>
                        <TableCell>{user.fullName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={
                            user.role === "admin" 
                              ? "destructive" 
                              : user.role === "warehouse_staff" 
                              ? "secondary" 
                              : user.role === "driver"
                              ? "outline"
                              : "outline"
                          } className={user.role === "driver" ? "bg-amber-500 text-white hover:bg-amber-600" : ""}>
                            {user.role === "admin" 
                              ? "Admin" 
                              : user.role === "warehouse_staff" 
                              ? "Warehouse Staff" 
                              : user.role === "driver"
                              ? "Driver"
                              : "Client User"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {user.isDeleted ? (
                            <Badge variant="destructive">Deactivated</Badge>
                          ) : (
                            <Badge variant="outline" className="bg-green-500 text-white hover:bg-green-600">Active</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                            >
                              <Edit className="h-4 w-4" />
                              <span className="sr-only">Edit</span>
                            </Button>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-destructive border-destructive hover:bg-destructive/10"
                            >
                              <Trash className="h-4 w-4" />
                              <span className="sr-only">Delete</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-10">
                        {search ? (
                          <div className="text-center">
                            <p className="text-muted-foreground mb-2">No users found matching "{search}"</p>
                            <Button variant="outline" onClick={() => setSearch("")}>
                              Clear Search
                            </Button>
                          </div>
                        ) : (
                          <div className="text-center">
                            <p className="text-muted-foreground mb-2">No users found</p>
                            <Button onClick={() => setOpen(true)}>
                              <UserPlus className="mr-2 h-4 w-4" />
                              Add First User
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}