import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus, Edit, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import VehicleCategoryForm from "./VehicleCategoryForm";

interface VehicleCategory {
  id: number;
  name: string;
  description: string | null;
  maxCapacity: number | null;
  maxWeight: number | null;
  features: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function VehicleCategoryList() {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory | null>(null);

  const { data: categories, isLoading } = useQuery<VehicleCategory[]>({
    queryKey: ["/api/vehicle-categories"],
    staleTime: 60000, // 1 minute
  });

  const handleEdit = (category: VehicleCategory) => {
    setSelectedCategory(category);
    setOpenDialog(true);
  };

  const handleAddNew = () => {
    setSelectedCategory(null);
    setOpenDialog(true);
  };

  const renderFeatureBadges = (features: string | null) => {
    if (!features) return <span className="text-gray-500 dark:text-gray-400">No features</span>;

    try {
      if (features.startsWith('[')) {
        // Try to parse as JSON
        const parsedFeatures = JSON.parse(features);
        return (
          <div className="flex flex-wrap gap-2">
            {parsedFeatures.map((feature: string, index: number) => (
              <Badge key={index} variant="secondary">{feature}</Badge>
            ))}
          </div>
        );
      } else {
        // Parse as comma-separated string
        return (
          <div className="flex flex-wrap gap-2">
            {features.split(',').map((feature, index) => (
              <Badge key={index} variant="secondary">{feature.trim()}</Badge>
            ))}
          </div>
        );
      }
    } catch (e) {
      // If parsing fails, just display as text
      return <span>{features}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Vehicle Categories</h2>
        <Button onClick={handleAddNew}>
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories && categories.length > 0 ? (
          categories.map((category) => (
            <Card key={category.id} className="overflow-hidden">
              <CardHeader className="bg-muted/50">
                <CardTitle className="flex justify-between items-start">
                  <span>{category.name}</span>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleEdit(category)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </CardTitle>
                <CardDescription>
                  {category.description || "No description provided"}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium mb-1">Max Capacity</p>
                      <p>{category.maxCapacity !== null ? `${category.maxCapacity} m³` : "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">Max Weight</p>
                      <p>{category.maxWeight !== null ? `${category.maxWeight} kg` : "N/A"}</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium mb-2">Features</p>
                    {renderFeatureBadges(category.features)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center p-8 border rounded-lg bg-muted/30">
            <p className="text-lg mb-4">No vehicle categories found</p>
            <Button onClick={handleAddNew}>
              <Plus className="w-4 h-4 mr-2" />
              Create your first category
            </Button>
          </div>
        )}
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {selectedCategory ? "Edit Vehicle Category" : "Add New Vehicle Category"}
            </DialogTitle>
            <DialogDescription>
              {selectedCategory 
                ? "Update the details of this vehicle category." 
                : "Create a new vehicle category to classify your fleet."}
            </DialogDescription>
          </DialogHeader>
          <Separator />
          <div className="py-4">
            <VehicleCategoryForm 
              onSuccess={() => setOpenDialog(false)}
              initialData={selectedCategory ? {
                name: selectedCategory.name,
                description: selectedCategory.description || undefined,
                maxCapacity: selectedCategory.maxCapacity || undefined,
                maxWeight: selectedCategory.maxWeight || undefined,
                features: selectedCategory.features || undefined,
              } : undefined}
              isEdit={!!selectedCategory}
              categoryId={selectedCategory?.id}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}