import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Facebook, Twitter, Linkedin, Share2, Plus, ExternalLink, Trash2, Edit, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/lib/language-context";

// Define the form schema for creating/editing templates
const templateFormSchema = z.object({
  platform: z.string().min(1, "Platform is required"),
  milestoneType: z.string().min(1, "Milestone type is required"),
  name: z.string().min(3, "Name must be at least 3 characters"),
  templateText: z.string().min(10, "Template text must be at least 10 characters"),
  isDefault: z.boolean().default(false),
});

type TemplateFormValues = z.infer<typeof templateFormSchema>;

// Define the form schema for sharing
const shareFormSchema = z.object({
  shipmentId: z.number().positive("A shipment is required"),
  platform: z.string().min(1, "Platform is required"),
  milestoneType: z.string().min(1, "Milestone type is required"),
  templateId: z.union([z.number(), z.string(), z.undefined()]),
  customMessage: z.string().optional(),
});

type ShareFormValues = z.infer<typeof shareFormSchema>;

import { LanguageProvider } from "@/lib/language-context";

// Wrapper component that ensures access to language context
export default function SocialSharingPage() {
  return (
    <LanguageProvider initialLanguage="en">
      <SocialSharingPageContent />
    </LanguageProvider>
  );
}

function SocialSharingPageContent() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("share");
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");
  const [selectedMilestoneType, setSelectedMilestoneType] = useState<string>("all");
  const [previewMessage, setPreviewMessage] = useState<string>("");
  const [currentShareUrl, setCurrentShareUrl] = useState<string>("");

  // Templates form
  const templateForm = useForm<TemplateFormValues>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      platform: "",
      milestoneType: "",
      name: "",
      templateText: "",
      isDefault: false,
    },
  });

  // Share form
  const shareForm = useForm<ShareFormValues>({
    resolver: zodResolver(shareFormSchema),
    defaultValues: {
      shipmentId: undefined,
      platform: "",
      milestoneType: "",
      templateId: undefined,
      customMessage: "",
    },
  });

  // Reset form when editing template changes
  useEffect(() => {
    if (editingTemplate) {
      templateForm.reset({
        platform: editingTemplate.platform,
        milestoneType: editingTemplate.milestoneType,
        name: editingTemplate.name,
        templateText: editingTemplate.templateText,
        isDefault: editingTemplate.isDefault,
      });
    } else {
      templateForm.reset({
        platform: "",
        milestoneType: "",
        name: "",
        templateText: "",
        isDefault: false,
      });
    }
  }, [editingTemplate, templateForm]);

  // Fetch templates
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/social-sharing/templates", selectedPlatform, selectedMilestoneType],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedPlatform !== "all") {
        params.append("platform", selectedPlatform);
      }
      if (selectedMilestoneType !== "all") {
        params.append("milestoneType", selectedMilestoneType);
      }
      
      const response = await fetch(`/api/social-sharing/templates?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch templates");
      }
      return response.json();
    },
    enabled: activeTab === "templates",
  });

  // Fetch history
  const { data: shareHistory, isLoading: historyLoading } = useQuery({
    queryKey: ["/api/social-sharing/history"],
    queryFn: async () => {
      const response = await fetch("/api/social-sharing/history");
      if (!response.ok) {
        throw new Error("Failed to fetch share history");
      }
      return response.json();
    },
    enabled: activeTab === "history",
  });

  // Fetch shipments for dropdown
  const { data: shipmentsData, isLoading: shipmentsLoading } = useQuery({
    queryKey: ["/api/shipments"],
    queryFn: async () => {
      const response = await fetch("/api/shipments");
      if (!response.ok) {
        throw new Error("Failed to fetch shipments");
      }
      return response.json();
    },
  });
  
  // Extract shipments array from response data
  const shipments = shipmentsData?.shipments || [];

  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: async (data: TemplateFormValues) => {
      const response = await fetch("/api/social-sharing/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create template");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Template created",
        description: "The social share template has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/social-sharing/templates"] });
      templateForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error creating template",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update template mutation
  const updateTemplateMutation = useMutation({
    mutationFn: async (data: { id: number; template: TemplateFormValues }) => {
      const response = await fetch(`/api/social-sharing/templates/${data.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data.template),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update template");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Template updated",
        description: "The social share template has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/social-sharing/templates"] });
      setEditingTemplate(null);
      templateForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating template",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete template mutation
  const deleteTemplateMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/social-sharing/templates/${id}`, {
        method: "DELETE",
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete template");
      }
      
      return true;
    },
    onSuccess: () => {
      toast({
        title: "Template deleted",
        description: "The social share template has been deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/social-sharing/templates"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error deleting template",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Preview template mutation
  const previewTemplateMutation = useMutation({
    mutationFn: async (data: { templateId: number; shipmentId: number }) => {
      const response = await fetch(`/api/social-sharing/process-template/${data.templateId}/${data.shipmentId}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to preview template");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setPreviewMessage(data.message);
    },
    onError: (error: Error) => {
      toast({
        title: "Error previewing template",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Share to social media mutation
  const shareMutation = useMutation({
    mutationFn: async (data: ShareFormValues) => {
      const response = await fetch("/api/social-sharing/share", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to share to social media");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Shared successfully",
        description: "Your shipment milestone has been shared successfully.",
      });
      setCurrentShareUrl(data.shareUrl);
      queryClient.invalidateQueries({ queryKey: ["/api/social-sharing/history"] });
      shareForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error sharing",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Template form submission handler
  const onTemplateSubmit = (data: TemplateFormValues) => {
    if (editingTemplate) {
      updateTemplateMutation.mutate({ id: editingTemplate.id, template: data });
    } else {
      createTemplateMutation.mutate(data);
    }
  };

  // Share form submission handler
  const onShareSubmit = (data: ShareFormValues) => {
    shareMutation.mutate(data);
  };

  // Get templates for the selected platform and milestone
  const filteredTemplates = templates?.filter(
    (template: any) => 
      (selectedPlatform === "all" || template.platform === selectedPlatform) &&
      (selectedMilestoneType === "all" || template.milestoneType === selectedMilestoneType)
  );

  // Preview the selected template or custom message
  const handlePreview = () => {
    const shipmentId = shareForm.getValues("shipmentId");
    const templateId = shareForm.getValues("templateId");
    
    if (!shipmentId) {
      toast({
        title: "Shipment required",
        description: "Please select a shipment to preview.",
        variant: "destructive",
      });
      return;
    }
    
    const isCustomMessage = templateId === "custom" || !templateId;
    const isNumericTemplate = typeof templateId === "number";
    
    if (!isCustomMessage && isNumericTemplate) {
      // Template is selected, call the API to process the template
      previewTemplateMutation.mutate({ 
        templateId: Number(templateId), 
        shipmentId: Number(shipmentId) 
      });
    } else {
      // Custom message or no template, just use the custom message
      setPreviewMessage(shareForm.getValues("customMessage") || "");
    }
  };

  // Get platform icon
  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "twitter":
        return <Twitter className="h-4 w-4" />;
      case "facebook":
        return <Facebook className="h-4 w-4" />;
      case "linkedin":
        return <Linkedin className="h-4 w-4" />;
      default:
        return <Share2 className="h-4 w-4" />;
    }
  };

  return (
    <div className="container py-8">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold">Social Sharing</h1>
          <p className="text-muted-foreground">
            Share shipment milestones with your network on social media platforms.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="share">Share Updates</TabsTrigger>
            <TabsTrigger value="templates">Manage Templates</TabsTrigger>
            <TabsTrigger value="history">Sharing History</TabsTrigger>
          </TabsList>

          {/* Share Updates Tab */}
          <TabsContent value="share" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Share Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Share a Shipment Milestone</CardTitle>
                  <CardDescription>
                    Share updates about your shipments on social media platforms.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...shareForm}>
                    <form onSubmit={shareForm.handleSubmit(onShareSubmit)} className="space-y-4">
                      <FormField
                        control={shareForm.control}
                        name="shipmentId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Shipment</FormLabel>
                            <Select
                              onValueChange={(value) => field.onChange(parseInt(value, 10))}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a shipment" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {shipmentsLoading ? (
                                  <SelectItem value="loading">Loading shipments...</SelectItem>
                                ) : (
                                  shipments?.map((shipment: any) => (
                                    <SelectItem key={shipment.id} value={shipment.id.toString()}>
                                      {shipment.trackingNumber || `Shipment #${shipment.id}`} - {shipment.origin} to {shipment.destination}
                                    </SelectItem>
                                  ))
                                )}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={shareForm.control}
                        name="platform"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Platform</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a platform" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="twitter">Twitter</SelectItem>
                                <SelectItem value="facebook">Facebook</SelectItem>
                                <SelectItem value="linkedin">LinkedIn</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={shareForm.control}
                        name="milestoneType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Milestone Type</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a milestone type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="order_created">Order Created</SelectItem>
                                <SelectItem value="processing">Processing</SelectItem>
                                <SelectItem value="in_transit">In Transit</SelectItem>
                                <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                                <SelectItem value="delivered">Delivered</SelectItem>
                                <SelectItem value="delayed">Delayed</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={shareForm.control}
                        name="templateId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Template (Optional)</FormLabel>
                            <Select
                              onValueChange={(value) => {
                                if (value === "custom") {
                                  field.onChange("custom");
                                } else if (value) {
                                  field.onChange(parseInt(value, 10));
                                } else {
                                  field.onChange(undefined);
                                }
                              }}
                              value={field.value?.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Use custom message (no template)" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="custom">Use custom message (no template)</SelectItem>
                                {templates?.filter(
                                  (t: any) => 
                                    (!shareForm.getValues("platform") || t.platform === shareForm.getValues("platform")) &&
                                    (!shareForm.getValues("milestoneType") || t.milestoneType === shareForm.getValues("milestoneType"))
                                ).map((template: any) => (
                                  <SelectItem key={template.id} value={template.id.toString()}>
                                    {template.name} {template.isDefault && "(Default)"}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              If no template is selected, you can write a custom message below.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={shareForm.control}
                        name="customMessage"
                        render={({ field }) => {
                          const templateId = shareForm.getValues("templateId");
                          const isCustomMessage = templateId === "custom" || !templateId;
                          const isNumericTemplate = typeof templateId === "number";
                          // Convert to strict boolean to avoid type errors
                          const shouldDisable = Boolean(templateId && !isCustomMessage && isNumericTemplate);
                          
                          return (
                            <FormItem>
                              <FormLabel>Custom Message</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Enter a custom message or leave blank to use template..."
                                  {...field}
                                  disabled={shouldDisable ? true : false}
                                />
                              </FormControl>
                              <FormDescription>
                                Only used if no template is selected. Available placeholders: &#123;&#123;trackingNumber&#125;&#125;, &#123;&#123;origin&#125;&#125;, &#123;&#123;destination&#125;&#125;, &#123;&#123;status&#125;&#125;, &#123;&#123;estimatedDelivery&#125;&#125;, &#123;&#123;currentLocation&#125;&#125;
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />

                      <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={handlePreview}>
                          Preview
                        </Button>
                        <Button type="submit">Share</Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {/* Preview & Share Result */}
              <div className="flex flex-col gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Message Preview</CardTitle>
                    <CardDescription>
                      This is how your message will appear on social media.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded-lg p-4 min-h-[100px] bg-muted/30">
                      {previewMessage ? (
                        <p>{previewMessage}</p>
                      ) : (
                        <p className="text-muted-foreground">
                          Preview will appear here after you select a template or enter a custom message.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {currentShareUrl && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Share Link</CardTitle>
                      <CardDescription>
                        Use this link to share on social media platforms.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 overflow-hidden bg-muted/30 border rounded-lg p-2">
                          <div className="overflow-x-auto">
                            <code className="text-sm">{currentShareUrl}</code>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(currentShareUrl);
                              toast({
                                title: "Copied!",
                                description: "The URL has been copied to your clipboard.",
                              });
                            }}
                          >
                            Copy
                          </Button>
                        </div>
                        <Button className="w-full" variant="outline" asChild>
                          <a href={currentShareUrl} target="_blank" rel="noopener noreferrer">
                            Open in New Tab <ExternalLink className="ml-2 h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Template Form */}
              <div className="md:col-span-5">
                <Card>
                  <CardHeader>
                    <CardTitle>{editingTemplate ? "Edit Template" : "Create Template"}</CardTitle>
                    <CardDescription>
                      {editingTemplate
                        ? "Edit an existing social sharing template."
                        : "Create a new template to use for social media sharing."}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form {...templateForm}>
                      <form onSubmit={templateForm.handleSubmit(onTemplateSubmit)} className="space-y-4">
                        <FormField
                          control={templateForm.control}
                          name="platform"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Platform</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a platform" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="twitter">Twitter</SelectItem>
                                  <SelectItem value="facebook">Facebook</SelectItem>
                                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={templateForm.control}
                          name="milestoneType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Milestone Type</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a milestone type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="order_created">Order Created</SelectItem>
                                  <SelectItem value="processing">Processing</SelectItem>
                                  <SelectItem value="in_transit">In Transit</SelectItem>
                                  <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                                  <SelectItem value="delivered">Delivered</SelectItem>
                                  <SelectItem value="delayed">Delayed</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={templateForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Template Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter a descriptive name..." {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={templateForm.control}
                          name="templateText"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Template Text</FormLabel>
                              <FormControl>
                                <Textarea placeholder="Enter the template text..." {...field} />
                              </FormControl>
                              <FormDescription>
                                Use placeholders: &#123;&#123;trackingNumber&#125;&#125;, &#123;&#123;origin&#125;&#125;, &#123;&#123;destination&#125;&#125;, &#123;&#123;status&#125;&#125;, &#123;&#123;estimatedDelivery&#125;&#125;, &#123;&#123;currentLocation&#125;&#125;
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={templateForm.control}
                          name="isDefault"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <div className="space-y-1 leading-none">
                                <FormLabel>
                                  Set as default for this platform and milestone type
                                </FormLabel>
                                <FormDescription>
                                  This template will be selected by default when sharing on this platform for this milestone type.
                                </FormDescription>
                              </div>
                            </FormItem>
                          )}
                        />

                        <div className="flex gap-2">
                          {editingTemplate && (
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setEditingTemplate(null)}
                            >
                              Cancel
                            </Button>
                          )}
                          <Button type="submit" className="ml-auto">
                            {editingTemplate ? "Update Template" : "Create Template"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>

              {/* Template List */}
              <div className="md:col-span-7">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Templates</CardTitle>
                      <CardDescription>
                        Manage your social sharing templates.
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Select
                        value={selectedPlatform}
                        onValueChange={setSelectedPlatform}
                      >
                        <SelectTrigger className="w-[150px]">
                          <SelectValue placeholder="All Platforms" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Platforms</SelectItem>
                          <SelectItem value="twitter">Twitter</SelectItem>
                          <SelectItem value="facebook">Facebook</SelectItem>
                          <SelectItem value="linkedin">LinkedIn</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select
                        value={selectedMilestoneType}
                        onValueChange={setSelectedMilestoneType}
                      >
                        <SelectTrigger className="w-[150px]">
                          <SelectValue placeholder="All Milestones" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Milestones</SelectItem>
                          <SelectItem value="order_created">Order Created</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="in_transit">In Transit</SelectItem>
                          <SelectItem value="out_for_delivery">Out for Delivery</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="delayed">Delayed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {templatesLoading ? (
                      <div className="text-center py-4">Loading templates...</div>
                    ) : templates?.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground mb-4">No templates found.</p>
                        <Button
                          variant="outline"
                          onClick={() => setActiveTab("templates")}
                        >
                          <Plus className="h-4 w-4 mr-2" /> Create a Template
                        </Button>
                      </div>
                    ) : (
                      <div className="border rounded-md">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name</TableHead>
                              <TableHead>Platform</TableHead>
                              <TableHead>Milestone</TableHead>
                              <TableHead>Default</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredTemplates?.map((template: any) => (
                              <TableRow key={template.id}>
                                <TableCell className="font-medium">{template.name}</TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    {getPlatformIcon(template.platform)}
                                    <span className="capitalize">{template.platform}</span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline">
                                    {template.milestoneType.replace(/_/g, " ")}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {template.isDefault && (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  )}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => setEditingTemplate(template)}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        if (window.confirm("Are you sure you want to delete this template?")) {
                                          deleteTemplateMutation.mutate(template.id);
                                        }
                                      }}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Sharing History</CardTitle>
                <CardDescription>
                  View your social media sharing history.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {historyLoading ? (
                  <div className="text-center py-4">Loading history...</div>
                ) : !shareHistory || shareHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">No sharing history found.</p>
                    <Button variant="outline" onClick={() => setActiveTab("share")}>
                      Share Your First Update
                    </Button>
                  </div>
                ) : (
                  <div className="border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Platform</TableHead>
                          <TableHead>Milestone</TableHead>
                          <TableHead>Shipment</TableHead>
                          <TableHead>Message</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {shareHistory.map((history: any) => (
                          <TableRow key={history.id}>
                            <TableCell>
                              {format(new Date(history.sharedAt), "MMM d, yyyy h:mm a")}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {getPlatformIcon(history.platform)}
                                <span className="capitalize">{history.platform}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {history.milestoneType.replace(/_/g, " ")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {history.shipment
                                ? history.shipment.trackingNumber || `#${history.shipment.id}`
                                : `#${history.shipmentId}`}
                            </TableCell>
                            <TableCell className="max-w-[200px] truncate" title={history.shareMessage}>
                              {history.shareMessage}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                asChild
                              >
                                <a href={history.shareUrl} target="_blank" rel="noopener noreferrer">
                                  Open <ExternalLink className="ml-2 h-3 w-3" />
                                </a>
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}