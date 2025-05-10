import { useState } from "react";
import { VehicleSelector } from "@/components/vehicle/vehicle-selector";
import { VehicleType, VehicleManufacturer, VehicleModel } from "@shared/vehicle-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function VehicleSelectorPage() {
  const [selectedVehicle, setSelectedVehicle] = useState<{
    vehicleType: VehicleType | null;
    manufacturer: VehicleManufacturer | null;
    model: VehicleModel | null;
  }>({
    vehicleType: null,
    manufacturer: null,
    model: null
  });

  const handleVehicleSelection = (selection: {
    vehicleType: VehicleType | null;
    manufacturer: VehicleManufacturer | null;
    model: VehicleModel | null;
  }) => {
    setSelectedVehicle(selection);
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col gap-8">
        {/* Page header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Vehicle Selection System</h1>
          <p className="text-muted-foreground">
            Select a vehicle for your logistics operations using our comprehensive database
          </p>
        </div>

        {/* Vehicle selector */}
        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Logistics Vehicle</CardTitle>
              <CardDescription>
                Choose a vehicle type, manufacturer, and model from our extensive database
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VehicleSelector onVehicleSelected={handleVehicleSelection} />
            </CardContent>
          </Card>

          {/* Vehicle details display section */}
          {selectedVehicle.model && (
            <Card className="overflow-hidden border-2 border-primary/10">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10">
                <CardTitle>Selected Vehicle Details</CardTitle>
                <CardDescription>
                  Complete information about your selected vehicle
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Vehicle Information</h3>
                    <dl className="space-y-4">
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Category</dt>
                        <dd className="mt-1 text-lg">{selectedVehicle.vehicleType?.name}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Manufacturer</dt>
                        <dd className="mt-1 text-lg">{selectedVehicle.manufacturer?.name}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Model</dt>
                        <dd className="mt-1 text-lg">{selectedVehicle.model?.name}</dd>
                      </div>
                      {selectedVehicle.model?.fuelType && (
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground">Fuel Type</dt>
                          <dd className="mt-1">
                            <Badge className={selectedVehicle.model.fuelType === "Electric" ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" : ""}>
                              {selectedVehicle.model.fuelType}
                            </Badge>
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Logistics Specifications</h3>
                    <dl className="space-y-4">
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Capacity</dt>
                        <dd className="mt-1 text-lg">{selectedVehicle.model?.capacityTons} tons</dd>
                      </div>
                      {selectedVehicle.model?.dimensions && (
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground">Dimensions</dt>
                          <dd className="mt-1 text-lg">{selectedVehicle.model.dimensions}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Recommended Use</dt>
                        <dd className="mt-1 text-lg">
                          {getRecommendedUse(selectedVehicle.vehicleType?.id, selectedVehicle.model?.capacityTons)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper function to determine recommended use based on vehicle type and capacity
function getRecommendedUse(vehicleTypeId?: string, capacityTons?: number): string {
  if (!vehicleTypeId || capacityTons === undefined) {
    return "General logistics operations";
  }

  switch (vehicleTypeId) {
    case "semi_truck":
      return capacityTons > 25 
        ? "Long-haul heavy freight transportation"
        : "Regional distribution and freight transportation";
    case "delivery_truck":
      return capacityTons > 5 
        ? "Urban distribution centers and wholesale delivery" 
        : "Last-mile delivery and urban logistics";
    case "van":
      return "Parcel delivery and urban courier services";
    case "refrigerated":
      return "Temperature-controlled goods transportation";
    case "flatbed":
      return "Construction materials and machinery transport";
    case "tanker":
      return "Liquid cargo transportation";
    case "specialized":
      return "Specialized industry-specific logistics";
    case "motorcycle":
      return "Ultra-fast urban deliveries and courier services";
    case "electric":
      return "Eco-friendly logistics operations";
    default:
      return "General logistics operations";
  }
}