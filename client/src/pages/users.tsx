import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Loader2, 
  Search, 
  Trash, 
  Edit, 
  UserPlus, 
  Shield, 
  ShieldCheck, 
  AlertCircle,
  Mail,
  UserCog,
  Send
} from "lucide-react";

const UserRoles = ["admin", "warehouse_staff", "driver", "user"] as const;

type UserRole = typeof UserRoles[number];

interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
  firebaseUid?: string | null;
}

const userFormSchema = z.object({
  username: z.string().min(3, {
    message: "Username must be at least 3 characters."
  }),
  email: z.string().email({
    message: "Please enter a valid email."
  }),
  fullName: z.string().min(2, {
    message: "Full name must be at least 2 characters."
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters."
  }).optional(),
  role: z.enum(UserRoles)
});

type UserFormValues = z.infer<typeof userFormSchema>;

// Schema for user invitation form
const invitationFormSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address."
  }),
  role: z.enum(UserRoles, {
    message: "Please select a valid role."
  })
});

type InvitationFormValues = z.infer<typeof invitationFormSchema>;

export default function UsersPage() {
  const [search, setSearch] = useState<string>("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState<boolean>(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState<boolean>(false);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { toast } = useToast();
  
  // Form setup for creating users
  const createForm = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: "",
      email: "",
      fullName: "",
      password: "",
      role: "user"
    }
  });
  
  // Form setup for editing users
  const editForm = useForm<Partial<UserFormValues>>({
    resolver: zodResolver(
      userFormSchema.partial()
        .refine(data => Object.keys(data).length > 0, {
          message: "At least one field must be changed.",
          path: ["username"]
        })
    ),
  });
  
  // Form setup for user invitation
  const inviteForm = useForm<InvitationFormValues>({
    resolver: zodResolver(invitationFormSchema),
    defaultValues: {
      email: "",
      role: "user"
    }
  });
  
  // Fetch users
  const { data: users, isLoading, isError } = useQuery<User[]>({
    queryKey: ["/api/users"],
    staleTime: 30000, // 30 seconds
  });
  
  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (formData: UserFormValues) => {
      const response = await apiRequest("POST", "/api/users", formData);
      return response.json();
    },
    onSuccess: () => {
      setIsCreateDialogOpen(false);
      createForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "User created",
        description: "The user has been created successfully."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to create user: ${error.message}`,
        variant: "destructive"
      });
    }
  });
  
  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async (data: Partial<UserFormValues> & { id: number }) => {
      const { id, ...formData } = data;
      const response = await apiRequest("PATCH", `/api/users/${id}`, formData);
      return response.json();
    },
    onSuccess: () => {
      setIsEditDialogOpen(false);
      editForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "User updated",
        description: "The user has been updated successfully."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to update user: ${error.message}`,
        variant: "destructive"
      });
    }
  });
  
  // Delete (soft delete) user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: number) => {
      const response = await apiRequest("DELETE", `/api/users/${userId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "User deactivated",
        description: "The user has been deactivated successfully."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to deactivate user: ${error.message}`,
        variant: "destructive"
      });
    }
  });
  
  // Invite user mutation
  const inviteUserMutation = useMutation({
    mutationFn: async (data: InvitationFormValues) => {
      const response = await apiRequest("POST", "/api/invitations", data);
      return response.json();
    },
    onSuccess: () => {
      setIsInviteDialogOpen(false);
      inviteForm.reset();
      toast({
        title: "Invitation sent",
        description: "The invitation email has been sent successfully."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to send invitation: ${error.message}`,
        variant: "destructive"
      });
    }
  });
  
  // Handle search input change
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
  };
  
  // Handle form submission for creating a user
  function onCreateSubmit(data: UserFormValues) {
    createUserMutation.mutate(data);
  }
  
  // Handle form submission for editing a user
  function onEditSubmit(data: Partial<UserFormValues>) {
    if (!selectedUser) return;
    
    // Only include fields that were actually changed
    const changedFields = Object.entries(data).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== selectedUser[key as keyof User]) {
        acc[key as keyof typeof acc] = value;
      }
      return acc;
    }, {} as Partial<UserFormValues>);
    
    if (Object.keys(changedFields).length === 0) {
      toast({
        title: "No changes",
        description: "No changes were made to the user.",
      });
      setIsEditDialogOpen(false);
      return;
    }
    
    updateUserMutation.mutate({
      id: selectedUser.id,
      ...changedFields
    });
  }
  
  // Handle edit button click
  function handleEditClick(user: User) {
    setSelectedUser(user);
    editForm.reset({
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
    setIsEditDialogOpen(true);
  }
  
  // Handle create dialog close
  function handleCreateDialogClose() {
    setIsCreateDialogOpen(false);
    createForm.reset();
  }
  
  // Handle edit dialog close
  function handleEditDialogClose() {
    setIsEditDialogOpen(false);
    editForm.reset();
    setSelectedUser(null);
  }
  
  // Handle invite dialog close
  function handleInviteDialogClose() {
    setIsInviteDialogOpen(false);
    inviteForm.reset();
  }
  
  // Handle invitation submission
  function onInviteSubmit(data: InvitationFormValues) {
    inviteUserMutation.mutate(data);
  }
  
  // Filter users based on search term
  const filteredUsers = users?.filter(user => {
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
              onChange={handleSearchChange}
            />
          </div>
          <div className="flex space-x-2">
            <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary">
                  <Mail className="mr-2 h-4 w-4" />
                  Invite User
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Invite New User</DialogTitle>
                  <DialogDescription>
                    Send an invitation email to a new user. They'll be able to set up their account with the specified permission level.
                  </DialogDescription>
                </DialogHeader>
                <Form {...inviteForm}>
                  <form onSubmit={inviteForm.handleSubmit(onInviteSubmit)} className="space-y-4">
                    <FormField
                      control={inviteForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="someone@example.com" {...field} />
                          </FormControl>
                          <FormDescription>
                            The invitation will be sent to this email address
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={inviteForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="user">Client User</SelectItem>
                              <SelectItem value="warehouse_staff">Warehouse Staff</SelectItem>
                              <SelectItem value="driver">Driver</SelectItem>
                              <SelectItem value="admin">Administrator</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Sets the permission level for the invited user
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter className="mt-6">
                      <Button variant="outline" type="button" onClick={handleInviteDialogClose}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={inviteUserMutation.isPending}>
                        {inviteUserMutation.isPending && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        <Send className="mr-2 h-4 w-4" />
                        Send Invitation
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add User
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Create New User</DialogTitle>
                  <DialogDescription>
                    Fill in the details to create a new user account.
                  </DialogDescription>
                </DialogHeader>
                <Form {...createForm}>
                  <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                    <FormField
                      control={createForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input type="password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="user">Client User</SelectItem>
                              <SelectItem value="warehouse_staff">Warehouse Staff</SelectItem>
                              <SelectItem value="driver">Driver</SelectItem>
                              <SelectItem value="admin">Administrator</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            This determines what actions the user can perform.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter className="mt-6">
                      <Button variant="outline" type="button" onClick={handleCreateDialogClose}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createUserMutation.isPending}>
                        {createUserMutation.isPending && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Create User
                      </Button>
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
            {isLoading ? (
              <div className="flex flex-col justify-center items-center h-64">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/10 rounded-full blur-md animate-pulse"></div>
                  <Loader2 className="h-8 w-8 animate-spin text-primary relative" />
                </div>
                <p className="mt-4 text-sm text-muted-foreground">Loading secure user data...</p>
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center justify-center h-64">
                <div className="relative mb-4">
                  <div className="absolute inset-0 bg-red-500/20 rounded-full blur-md"></div>
                  <AlertCircle className="h-10 w-10 text-destructive relative" />
                </div>
                <p className="text-destructive font-medium">Failed to load users</p>
                <p className="text-muted-foreground text-sm mt-1">Please try again or contact support</p>
              </div>
            ) : (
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
                      filteredUsers.map((user: User) => (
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
                                onClick={() => handleEditClick(user)}
                              >
                                <Edit className="h-4 w-4" />
                                <span className="sr-only">Edit</span>
                              </Button>
                              
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-destructive border-destructive hover:bg-destructive/10"
                                  >
                                    <Trash className="h-4 w-4" />
                                    <span className="sr-only">Delete</span>
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will deactivate the user account.
                                      The user will no longer be able to log in.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteUserMutation.mutate(user.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      {deleteUserMutation.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                      ) : (
                                        <Trash className="h-4 w-4 mr-2" />
                                      )}
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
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
                              <Button onClick={() => setIsCreateDialogOpen(true)}>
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
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user details and permissions.
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                <FormField
                  control={editForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="Leave blank to keep current password" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Only fill this in if you want to change the password.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="user">Client User</SelectItem>
                          <SelectItem value="warehouse_staff">Warehouse Staff</SelectItem>
                          <SelectItem value="driver">Driver</SelectItem>
                          <SelectItem value="admin">Administrator</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        This determines what actions the user can perform.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter className="mt-6">
                  <Button variant="outline" type="button" onClick={handleEditDialogClose}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={updateUserMutation.isPending}>
                    {updateUserMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Save Changes
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}