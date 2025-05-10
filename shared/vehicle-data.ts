/**
 * Comprehensive vehicle database for FreightMind
 * Organized hierarchically by vehicle type, manufacturer, and models
 */

export type VehicleModel = {
  id: string;
  name: string;
  capacityTons?: number;
  fuelType?: string;
  dimensions?: string;
};

export type VehicleManufacturer = {
  id: string;
  name: string;
  models: VehicleModel[];
};

export type VehicleType = {
  id: string;
  name: string;
  manufacturers: VehicleManufacturer[];
};

/**
 * Comprehensive vehicle database structured hierarchically
 */
export const vehicleDatabase: VehicleType[] = [
  {
    id: "semi_truck",
    name: "Semi Trucks",
    manufacturers: [
      {
        id: "freightliner",
        name: "Freightliner",
        models: [
          { id: "cascadia", name: "Cascadia", capacityTons: 25 },
          { id: "coronado", name: "Coronado", capacityTons: 26 },
          { id: "ecascadia", name: "eCascadia (Electric)", capacityTons: 22, fuelType: "Electric" },
          { id: "m2_106", name: "M2 106", capacityTons: 18 },
          { id: "114sd", name: "114SD", capacityTons: 29 }
        ]
      },
      {
        id: "kenworth",
        name: "Kenworth",
        models: [
          { id: "t680", name: "T680", capacityTons: 27 },
          { id: "t880", name: "T880", capacityTons: 28 },
          { id: "w900", name: "W900", capacityTons: 26 },
          { id: "t370", name: "T370", capacityTons: 16 },
          { id: "t270", name: "T270", capacityTons: 12 }
        ]
      },
      {
        id: "peterbilt",
        name: "Peterbilt",
        models: [
          { id: "579", name: "579", capacityTons: 25 },
          { id: "389", name: "389", capacityTons: 27 },
          { id: "567", name: "567", capacityTons: 29 },
          { id: "520", name: "520", capacityTons: 23 }
        ]
      },
      {
        id: "volvo",
        name: "Volvo Trucks",
        models: [
          { id: "vnr", name: "VNR", capacityTons: 24 },
          { id: "vnl", name: "VNL", capacityTons: 26 },
          { id: "vnx", name: "VNX", capacityTons: 30 },
          { id: "vnr_electric", name: "VNR Electric", capacityTons: 22, fuelType: "Electric" }
        ]
      },
      {
        id: "mack",
        name: "Mack Trucks",
        models: [
          { id: "anthem", name: "Anthem", capacityTons: 26 },
          { id: "pinnacle", name: "Pinnacle", capacityTons: 25 },
          { id: "granite", name: "Granite", capacityTons: 28 },
          { id: "terrapro", name: "TerraPro", capacityTons: 22 }
        ]
      }
    ]
  },
  {
    id: "delivery_truck",
    name: "Delivery Trucks",
    manufacturers: [
      {
        id: "ford",
        name: "Ford",
        models: [
          { id: "f650", name: "F-650", capacityTons: 8.5 },
          { id: "f750", name: "F-750", capacityTons: 13 },
          { id: "transit", name: "Transit", capacityTons: 2.2 },
          { id: "e_transit", name: "E-Transit", capacityTons: 1.8, fuelType: "Electric" }
        ]
      },
      {
        id: "mercedes",
        name: "Mercedes-Benz",
        models: [
          { id: "sprinter", name: "Sprinter", capacityTons: 2.5 },
          { id: "actros", name: "Actros", capacityTons: 20 },
          { id: "econic", name: "Econic", capacityTons: 11 },
          { id: "esprinter", name: "eSprinter", capacityTons: 1.9, fuelType: "Electric" }
        ]
      },
      {
        id: "isuzu",
        name: "Isuzu",
        models: [
          { id: "npr", name: "NPR", capacityTons: 3.5 },
          { id: "nqr", name: "NQR", capacityTons: 5 },
          { id: "ftr", name: "FTR", capacityTons: 7 },
          { id: "n_series", name: "N-Series", capacityTons: 4 }
        ]
      },
      {
        id: "hino",
        name: "Hino",
        models: [
          { id: "155", name: "155", capacityTons: 3 },
          { id: "195", name: "195", capacityTons: 5 },
          { id: "268", name: "268", capacityTons: 7 },
          { id: "338", name: "338", capacityTons: 10 }
        ]
      }
    ]
  },
  {
    id: "van",
    name: "Delivery Vans",
    manufacturers: [
      {
        id: "ford",
        name: "Ford",
        models: [
          { id: "transit_connect", name: "Transit Connect", capacityTons: 0.9 },
          { id: "transit_custom", name: "Transit Custom", capacityTons: 1.2 }
        ]
      },
      {
        id: "mercedes",
        name: "Mercedes-Benz",
        models: [
          { id: "sprinter_van", name: "Sprinter Van", capacityTons: 1.8 },
          { id: "metris", name: "Metris", capacityTons: 1.2 },
          { id: "evito", name: "eVito", capacityTons: 1, fuelType: "Electric" }
        ]
      },
      {
        id: "ram",
        name: "RAM",
        models: [
          { id: "promaster", name: "ProMaster", capacityTons: 1.8 },
          { id: "promaster_city", name: "ProMaster City", capacityTons: 0.9 }
        ]
      },
      {
        id: "nissan",
        name: "Nissan",
        models: [
          { id: "nv200", name: "NV200", capacityTons: 0.7 },
          { id: "nv_cargo", name: "NV Cargo", capacityTons: 1.5 }
        ]
      }
    ]
  },
  {
    id: "refrigerated",
    name: "Refrigerated Trucks",
    manufacturers: [
      {
        id: "carrier_transicold",
        name: "Carrier Transicold",
        models: [
          { id: "x4_7300", name: "X4 7300", capacityTons: 15 },
          { id: "supra_950", name: "Supra 950", capacityTons: 8 }
        ]
      },
      {
        id: "thermo_king",
        name: "Thermo King",
        models: [
          { id: "precedent_s700", name: "Precedent S-700", capacityTons: 18 },
          { id: "t_series", name: "T-Series", capacityTons: 10 }
        ]
      }
    ]
  },
  {
    id: "flatbed",
    name: "Flatbed Trucks",
    manufacturers: [
      {
        id: "peterbilt",
        name: "Peterbilt",
        models: [
          { id: "367_flatbed", name: "367 Flatbed", capacityTons: 22 },
          { id: "348_flatbed", name: "348 Flatbed", capacityTons: 15 }
        ]
      },
      {
        id: "kenworth",
        name: "Kenworth",
        models: [
          { id: "t800_flatbed", name: "T800 Flatbed", capacityTons: 23 },
          { id: "t440_flatbed", name: "T440 Flatbed", capacityTons: 17 }
        ]
      }
    ]
  },
  {
    id: "tanker",
    name: "Tanker Trucks",
    manufacturers: [
      {
        id: "mack",
        name: "Mack",
        models: [
          { id: "pinnacle_tanker", name: "Pinnacle Tanker", capacityTons: 25 },
          { id: "granite_tanker", name: "Granite Tanker", capacityTons: 28 }
        ]
      },
      {
        id: "volvo",
        name: "Volvo Trucks",
        models: [
          { id: "vnr_tanker", name: "VNR Tanker", capacityTons: 24 },
          { id: "vnl_tanker", name: "VNL Tanker", capacityTons: 26 }
        ]
      }
    ]
  },
  {
    id: "specialized",
    name: "Specialized Trucks",
    manufacturers: [
      {
        id: "kenworth",
        name: "Kenworth",
        models: [
          { id: "t800_concrete", name: "T800 Concrete Mixer", capacityTons: 18 },
          { id: "t800_dump", name: "T800 Dump Truck", capacityTons: 20 }
        ]
      },
      {
        id: "peterbilt",
        name: "Peterbilt",
        models: [
          { id: "367_dump", name: "367 Dump Truck", capacityTons: 22 },
          { id: "520_garbage", name: "520 Garbage Truck", capacityTons: 15 }
        ]
      },
      {
        id: "mack",
        name: "Mack",
        models: [
          { id: "granite_mixer", name: "Granite Mixer", capacityTons: 19 },
          { id: "lr_garbage", name: "LR Electric Garbage Truck", capacityTons: 14, fuelType: "Electric" }
        ]
      }
    ]
  },
  {
    id: "motorcycle",
    name: "Delivery Motorcycles",
    manufacturers: [
      {
        id: "honda",
        name: "Honda",
        models: [
          { id: "super_cub", name: "Super Cub", capacityTons: 0.1 },
          { id: "benley", name: "Benley", capacityTons: 0.12 }
        ]
      },
      {
        id: "yamaha",
        name: "Yamaha",
        models: [
          { id: "ybr125", name: "YBR125", capacityTons: 0.1 },
          { id: "t150", name: "T150", capacityTons: 0.12 }
        ]
      },
      {
        id: "zero",
        name: "Zero Motorcycles",
        models: [
          { id: "fxs", name: "FXS", capacityTons: 0.08, fuelType: "Electric" },
          { id: "sr", name: "SR", capacityTons: 0.09, fuelType: "Electric" }
        ]
      }
    ]
  },
  {
    id: "electric",
    name: "Electric Logistics Vehicles",
    manufacturers: [
      {
        id: "tesla",
        name: "Tesla",
        models: [
          { id: "semi", name: "Semi", capacityTons: 36, fuelType: "Electric" },
          { id: "cybertruck", name: "Cybertruck", capacityTons: 1.5, fuelType: "Electric" }
        ]
      },
      {
        id: "rivian",
        name: "Rivian",
        models: [
          { id: "edv700", name: "EDV 700", capacityTons: 2.3, fuelType: "Electric" },
          { id: "edv500", name: "EDV 500", capacityTons: 1.8, fuelType: "Electric" }
        ]
      },
      {
        id: "byd",
        name: "BYD",
        models: [
          { id: "t3", name: "T3", capacityTons: 0.8, fuelType: "Electric" },
          { id: "etruck", name: "eTruck", capacityTons: 10.5, fuelType: "Electric" }
        ]
      }
    ]
  }
];

/**
 * Find a vehicle by its type, manufacturer, and model IDs
 */
export function findVehicle(typeId: string, manufacturerId: string, modelId: string): VehicleModel | null {
  const vehicleType = vehicleDatabase.find(type => type.id === typeId);
  if (!vehicleType) return null;

  const manufacturer = vehicleType.manufacturers.find(m => m.id === manufacturerId);
  if (!manufacturer) return null;

  const model = manufacturer.models.find(m => m.id === modelId);
  return model || null;
}

/**
 * Get a flat list of all vehicle models for easier lookup
 */
export function getAllVehicleModels(): Array<{
  typeId: string;
  typeName: string;
  manufacturerId: string;
  manufacturerName: string;
  modelId: string;
  modelName: string;
  capacityTons?: number;
  fuelType?: string;
}> {
  const allModels: Array<{
    typeId: string;
    typeName: string;
    manufacturerId: string;
    manufacturerName: string;
    modelId: string;
    modelName: string;
    capacityTons?: number;
    fuelType?: string;
  }> = [];

  vehicleDatabase.forEach(vehicleType => {
    vehicleType.manufacturers.forEach(manufacturer => {
      manufacturer.models.forEach(model => {
        allModels.push({
          typeId: vehicleType.id,
          typeName: vehicleType.name,
          manufacturerId: manufacturer.id,
          manufacturerName: manufacturer.name,
          modelId: model.id,
          modelName: model.name,
          capacityTons: model.capacityTons,
          fuelType: model.fuelType
        });
      });
    });
  });

  return allModels;
}