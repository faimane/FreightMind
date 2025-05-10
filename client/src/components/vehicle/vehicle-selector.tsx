import { useState, useEffect } from "react";
import { 
  Select, 
  SelectContent, 
  SelectGroup, 
  SelectItem, 
  SelectLabel, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  vehicleDatabase, 
  VehicleType, 
  VehicleManufacturer, 
  VehicleModel 
} from "@shared/vehicle-data";
import { cn } from "@/lib/utils";

interface VehicleSelectorProps {
  onVehicleSelected?: (selection: {
    vehicleType: VehicleType | null;
    manufacturer: VehicleManufacturer | null;
    model: VehicleModel | null;
  }) => void;
  defaultTypeId?: string;
  defaultManufacturerId?: string;
  defaultModelId?: string;
  className?: string;
}

export function VehicleSelector({
  onVehicleSelected,
  defaultTypeId,
  defaultManufacturerId,
  defaultModelId,
  className
}: VehicleSelectorProps) {
  const [selectedTypeId, setSelectedTypeId] = useState<string | undefined>(defaultTypeId);
  const [selectedManufacturerId, setSelectedManufacturerId] = useState<string | undefined>(defaultManufacturerId);
  const [selectedModelId, setSelectedModelId] = useState<string | undefined>(defaultModelId);

  const [vehicleType, setVehicleType] = useState<VehicleType | null>(null);
  const [manufacturer, setManufacturer] = useState<VehicleManufacturer | null>(null);
  const [model, setModel] = useState<VehicleModel | null>(null);

  // Update selected vehicle type when type ID changes
  useEffect(() => {
    if (!selectedTypeId) {
      setVehicleType(null);
      return;
    }

    const foundType = vehicleDatabase.find(type => type.id === selectedTypeId);
    setVehicleType(foundType || null);
    
    // Reset manufacturer and model when type changes
    if (selectedManufacturerId && (!foundType || !foundType.manufacturers.some(m => m.id === selectedManufacturerId))) {
      setSelectedManufacturerId(undefined);
      setManufacturer(null);
    }
  }, [selectedTypeId, selectedManufacturerId]);

  // Update selected manufacturer when manufacturer ID changes
  useEffect(() => {
    if (!selectedManufacturerId || !vehicleType) {
      setManufacturer(null);
      return;
    }

    const foundManufacturer = vehicleType.manufacturers.find(m => m.id === selectedManufacturerId);
    setManufacturer(foundManufacturer || null);
    
    // Reset model when manufacturer changes
    if (selectedModelId && (!foundManufacturer || !foundManufacturer.models.some(m => m.id === selectedModelId))) {
      setSelectedModelId(undefined);
      setModel(null);
    }
  }, [selectedManufacturerId, vehicleType, selectedModelId]);

  // Update selected model when model ID changes
  useEffect(() => {
    if (!selectedModelId || !manufacturer) {
      setModel(null);
      return;
    }

    const foundModel = manufacturer.models.find(m => m.id === selectedModelId);
    setModel(foundModel || null);
  }, [selectedModelId, manufacturer]);

  // Notify parent component of changes
  useEffect(() => {
    if (onVehicleSelected) {
      onVehicleSelected({
        vehicleType,
        manufacturer,
        model
      });
    }
  }, [vehicleType, manufacturer, model, onVehicleSelected]);

  return (
    <div className={cn("space-y-4", className)}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Vehicle Type Selector */}
        <div className="space-y-2">
          <Label htmlFor="vehicle-type">Vehicle Type</Label>
          <Select 
            value={selectedTypeId}
            onValueChange={(value) => setSelectedTypeId(value)}
          >
            <SelectTrigger id="vehicle-type">
              <SelectValue placeholder="Select vehicle type" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Available Vehicle Types</SelectLabel>
                {vehicleDatabase.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {/* Manufacturer Selector - Only enabled if vehicle type is selected */}
        <div className="space-y-2">
          <Label htmlFor="manufacturer">Manufacturer</Label>
          <Select 
            value={selectedManufacturerId}
            onValueChange={(value) => setSelectedManufacturerId(value)}
            disabled={!vehicleType}
          >
            <SelectTrigger id="manufacturer">
              <SelectValue placeholder={vehicleType ? "Select manufacturer" : "Select vehicle type first"} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Available Manufacturers</SelectLabel>
                {vehicleType?.manufacturers.map((mfr) => (
                  <SelectItem key={mfr.id} value={mfr.id}>
                    {mfr.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {/* Model Selector - Only enabled if manufacturer is selected */}
        <div className="space-y-2">
          <Label htmlFor="model">Model</Label>
          <Select 
            value={selectedModelId}
            onValueChange={(value) => setSelectedModelId(value)}
            disabled={!manufacturer}
          >
            <SelectTrigger id="model">
              <SelectValue placeholder={manufacturer ? "Select model" : "Select manufacturer first"} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Available Models</SelectLabel>
                {manufacturer?.models.map((model) => (
                  <SelectItem key={model.id} value={model.id}>
                    {model.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Vehicle Details Card - Only shown when a model is selected */}
      {model && (
        <Card className="mt-4 overflow-hidden border-2 border-primary/10 bg-gradient-to-br from-background to-secondary/5">
          <CardContent className="p-4">
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold">Selected Vehicle</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div>
                  <p className="text-sm text-muted-foreground">Type</p>
                  <p className="font-medium">{vehicleType?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Manufacturer</p>
                  <p className="font-medium">{manufacturer?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Model</p>
                  <p className="font-medium">{model.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Capacity</p>
                  <p className="font-medium">{model.capacityTons} tons</p>
                </div>
              </div>
              
              {model.fuelType && (
                <div className="mt-2">
                  <Badge className={model.fuelType === "Electric" ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" : ""}>
                    {model.fuelType} Powered
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}