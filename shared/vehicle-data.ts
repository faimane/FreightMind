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
  // SEMI TRUCKS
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
      },
      {
        id: "international",
        name: "International",
        models: [
          { id: "lt_series", name: "LT Series", capacityTons: 26 },
          { id: "rh_series", name: "RH Series", capacityTons: 24 },
          { id: "mv_series", name: "MV Series", capacityTons: 20 }
        ]
      },
      {
        id: "western_star",
        name: "Western Star",
        models: [
          { id: "5700xe", name: "5700XE", capacityTons: 27 },
          { id: "4900", name: "4900", capacityTons: 29 },
          { id: "4700", name: "4700", capacityTons: 25 }
        ]
      }
    ]
  },
  
  // DELIVERY TRUCKS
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
          { id: "e_transit", name: "E-Transit", capacityTons: 1.8, fuelType: "Electric" },
          { id: "f550", name: "F-550", capacityTons: 6.0 }
        ]
      },
      {
        id: "mercedes",
        name: "Mercedes-Benz",
        models: [
          { id: "sprinter", name: "Sprinter", capacityTons: 2.5 },
          { id: "actros", name: "Actros", capacityTons: 20 },
          { id: "econic", name: "Econic", capacityTons: 11 },
          { id: "esprinter", name: "eSprinter", capacityTons: 1.9, fuelType: "Electric" },
          { id: "atego", name: "Atego", capacityTons: 7.5 }
        ]
      },
      {
        id: "isuzu",
        name: "Isuzu",
        models: [
          { id: "npr", name: "NPR", capacityTons: 3.5 },
          { id: "nqr", name: "NQR", capacityTons: 5 },
          { id: "ftr", name: "FTR", capacityTons: 7 },
          { id: "n_series", name: "N-Series", capacityTons: 4 },
          { id: "f_series", name: "F-Series", capacityTons: 8 }
        ]
      },
      {
        id: "hino",
        name: "Hino",
        models: [
          { id: "155", name: "155", capacityTons: 3 },
          { id: "195", name: "195", capacityTons: 5 },
          { id: "268", name: "268", capacityTons: 7 },
          { id: "338", name: "338", capacityTons: 10 },
          { id: "358", name: "358", capacityTons: 12 }
        ]
      },
      {
        id: "mitsubishi_fuso",
        name: "Mitsubishi Fuso",
        models: [
          { id: "canter", name: "Canter", capacityTons: 3.5 },
          { id: "fighter", name: "Fighter", capacityTons: 6 },
          { id: "ecanter", name: "eCanter", capacityTons: 3.0, fuelType: "Electric" }
        ]
      }
    ]
  },
  
  // DELIVERY VANS
  {
    id: "van",
    name: "Delivery Vans",
    manufacturers: [
      {
        id: "ford",
        name: "Ford",
        models: [
          { id: "transit_connect", name: "Transit Connect", capacityTons: 0.9 },
          { id: "transit_custom", name: "Transit Custom", capacityTons: 1.2 },
          { id: "transit_cargo", name: "Transit Cargo", capacityTons: 1.5 }
        ]
      },
      {
        id: "mercedes",
        name: "Mercedes-Benz",
        models: [
          { id: "sprinter_van", name: "Sprinter Van", capacityTons: 1.8 },
          { id: "metris", name: "Metris", capacityTons: 1.2 },
          { id: "evito", name: "eVito", capacityTons: 1, fuelType: "Electric" },
          { id: "citan", name: "Citan", capacityTons: 0.7 }
        ]
      },
      {
        id: "ram",
        name: "RAM",
        models: [
          { id: "promaster", name: "ProMaster", capacityTons: 1.8 },
          { id: "promaster_city", name: "ProMaster City", capacityTons: 0.9 },
          { id: "promaster_3500", name: "ProMaster 3500", capacityTons: 2.1 }
        ]
      },
      {
        id: "nissan",
        name: "Nissan",
        models: [
          { id: "nv200", name: "NV200", capacityTons: 0.7 },
          { id: "nv_cargo", name: "NV Cargo", capacityTons: 1.5 },
          { id: "townstar", name: "Townstar", capacityTons: 0.8, fuelType: "Electric" }
        ]
      },
      {
        id: "volkswagen",
        name: "Volkswagen",
        models: [
          { id: "transporter", name: "Transporter", capacityTons: 1.2 },
          { id: "crafter", name: "Crafter", capacityTons: 1.8 },
          { id: "caddy", name: "Caddy", capacityTons: 0.7 },
          { id: "id_buzz_cargo", name: "ID.Buzz Cargo", capacityTons: 0.7, fuelType: "Electric" }
        ]
      },
      {
        id: "renault",
        name: "Renault",
        models: [
          { id: "kangoo", name: "Kangoo", capacityTons: 0.7 },
          { id: "trafic", name: "Trafic", capacityTons: 1.2 },
          { id: "master", name: "Master", capacityTons: 1.6 },
          { id: "kangoo_ze", name: "Kangoo Z.E", capacityTons: 0.6, fuelType: "Electric" }
        ]
      }
    ]
  },
  
  // REFRIGERATED TRUCKS
  {
    id: "refrigerated",
    name: "Refrigerated Trucks",
    manufacturers: [
      {
        id: "carrier_transicold",
        name: "Carrier Transicold",
        models: [
          { id: "x4_7300", name: "X4 7300", capacityTons: 15 },
          { id: "supra_950", name: "Supra 950", capacityTons: 8 },
          { id: "vector_8600mt", name: "Vector 8600MT", capacityTons: 22 },
          { id: "x4_7500", name: "X4 7500", capacityTons: 20 }
        ]
      },
      {
        id: "thermo_king",
        name: "Thermo King",
        models: [
          { id: "precedent_s700", name: "Precedent S-700", capacityTons: 18 },
          { id: "t_series", name: "T-Series", capacityTons: 10 },
          { id: "v_series", name: "V-Series", capacityTons: 12 },
          { id: "advancer_a400", name: "Advancer A-400", capacityTons: 20 }
        ]
      },
      {
        id: "schmitz_cargobull",
        name: "Schmitz Cargobull",
        models: [
          { id: "s_ko_cool", name: "S.KO COOL", capacityTons: 24 },
          { id: "m_ko", name: "M.KO", capacityTons: 10 }
        ]
      }
    ]
  },
  
  // FLATBED TRUCKS
  {
    id: "flatbed",
    name: "Flatbed Trucks",
    manufacturers: [
      {
        id: "peterbilt",
        name: "Peterbilt",
        models: [
          { id: "367_flatbed", name: "367 Flatbed", capacityTons: 22 },
          { id: "348_flatbed", name: "348 Flatbed", capacityTons: 15 },
          { id: "389_flatbed", name: "389 Flatbed", capacityTons: 25 }
        ]
      },
      {
        id: "kenworth",
        name: "Kenworth",
        models: [
          { id: "t800_flatbed", name: "T800 Flatbed", capacityTons: 23 },
          { id: "t440_flatbed", name: "T440 Flatbed", capacityTons: 17 },
          { id: "w900_flatbed", name: "W900 Flatbed", capacityTons: 24 }
        ]
      },
      {
        id: "mack",
        name: "Mack",
        models: [
          { id: "granite_flatbed", name: "Granite Flatbed", capacityTons: 26 },
          { id: "pinnacle_flatbed", name: "Pinnacle Flatbed", capacityTons: 24 }
        ]
      },
      {
        id: "international",
        name: "International",
        models: [
          { id: "hx_flatbed", name: "HX Flatbed", capacityTons: 25 },
          { id: "paystar_flatbed", name: "PayStar Flatbed", capacityTons: 27 }
        ]
      }
    ]
  },
  
  // TANKER TRUCKS
  {
    id: "tanker",
    name: "Tanker Trucks",
    manufacturers: [
      {
        id: "mack",
        name: "Mack",
        models: [
          { id: "pinnacle_tanker", name: "Pinnacle Tanker", capacityTons: 25 },
          { id: "granite_tanker", name: "Granite Tanker", capacityTons: 28 },
          { id: "anthem_tanker", name: "Anthem Tanker", capacityTons: 26 }
        ]
      },
      {
        id: "volvo",
        name: "Volvo Trucks",
        models: [
          { id: "vnr_tanker", name: "VNR Tanker", capacityTons: 24 },
          { id: "vnl_tanker", name: "VNL Tanker", capacityTons: 26 },
          { id: "vnx_tanker", name: "VNX Tanker", capacityTons: 30 }
        ]
      },
      {
        id: "kenworth",
        name: "Kenworth",
        models: [
          { id: "t800_tanker", name: "T800 Tanker", capacityTons: 26 },
          { id: "t880_tanker", name: "T880 Tanker", capacityTons: 28 }
        ]
      },
      {
        id: "peterbilt",
        name: "Peterbilt",
        models: [
          { id: "389_tanker", name: "389 Tanker", capacityTons: 27 },
          { id: "567_tanker", name: "567 Tanker", capacityTons: 29 }
        ]
      }
    ]
  },
  
  // SPECIALIZED TRUCKS
  {
    id: "specialized",
    name: "Specialized Trucks",
    manufacturers: [
      {
        id: "kenworth",
        name: "Kenworth",
        models: [
          { id: "t800_concrete", name: "T800 Concrete Mixer", capacityTons: 18 },
          { id: "t800_dump", name: "T800 Dump Truck", capacityTons: 20 },
          { id: "t880_rolloff", name: "T880 Roll-Off", capacityTons: 22 }
        ]
      },
      {
        id: "peterbilt",
        name: "Peterbilt",
        models: [
          { id: "367_dump", name: "367 Dump Truck", capacityTons: 22 },
          { id: "520_garbage", name: "520 Garbage Truck", capacityTons: 15 },
          { id: "348_sweeper", name: "348 Street Sweeper", capacityTons: 10 }
        ]
      },
      {
        id: "mack",
        name: "Mack",
        models: [
          { id: "granite_mixer", name: "Granite Mixer", capacityTons: 19 },
          { id: "lr_garbage", name: "LR Electric Garbage Truck", capacityTons: 14, fuelType: "Electric" },
          { id: "terrapro_pumper", name: "TerraPro Pumper", capacityTons: 16 }
        ]
      },
      {
        id: "freightliner",
        name: "Freightliner",
        models: [
          { id: "114sd_mixer", name: "114SD Mixer", capacityTons: 19 },
          { id: "114sd_dump", name: "114SD Dump", capacityTons: 21 },
          { id: "ecascadia_refuse", name: "eCascadia Refuse", capacityTons: 16, fuelType: "Electric" }
        ]
      }
    ]
  },
  
  // CARS (New Type)
  {
    id: "car",
    name: "Delivery Cars",
    manufacturers: [
      {
        id: "toyota",
        name: "Toyota",
        models: [
          { id: "corolla", name: "Corolla", capacityTons: 0.45 },
          { id: "camry", name: "Camry", capacityTons: 0.5 },
          { id: "prius", name: "Prius", capacityTons: 0.4, fuelType: "Hybrid" },
          { id: "bz4x", name: "bZ4X", capacityTons: 0.4, fuelType: "Electric" }
        ]
      },
      {
        id: "honda",
        name: "Honda",
        models: [
          { id: "civic", name: "Civic", capacityTons: 0.45 },
          { id: "accord", name: "Accord", capacityTons: 0.5 },
          { id: "insight", name: "Insight", capacityTons: 0.4, fuelType: "Hybrid" }
        ]
      },
      {
        id: "ford",
        name: "Ford",
        models: [
          { id: "focus", name: "Focus", capacityTons: 0.45 },
          { id: "fusion", name: "Fusion", capacityTons: 0.5 },
          { id: "mustang_mach_e", name: "Mustang Mach-E", capacityTons: 0.4, fuelType: "Electric" }
        ]
      },
      {
        id: "nissan",
        name: "Nissan",
        models: [
          { id: "sentra", name: "Sentra", capacityTons: 0.45 },
          { id: "altima", name: "Altima", capacityTons: 0.5 },
          { id: "leaf", name: "Leaf", capacityTons: 0.4, fuelType: "Electric" }
        ]
      },
      {
        id: "chevrolet",
        name: "Chevrolet",
        models: [
          { id: "malibu", name: "Malibu", capacityTons: 0.5 },
          { id: "spark", name: "Spark", capacityTons: 0.35 },
          { id: "bolt", name: "Bolt EV", capacityTons: 0.4, fuelType: "Electric" }
        ]
      },
      {
        id: "hyundai",
        name: "Hyundai",
        models: [
          { id: "elantra", name: "Elantra", capacityTons: 0.45 },
          { id: "sonata", name: "Sonata", capacityTons: 0.5 },
          { id: "ioniq", name: "IONIQ", capacityTons: 0.4, fuelType: "Hybrid" },
          { id: "ioniq_5", name: "IONIQ 5", capacityTons: 0.45, fuelType: "Electric" }
        ]
      },
      {
        id: "kia",
        name: "Kia",
        models: [
          { id: "forte", name: "Forte", capacityTons: 0.45 },
          { id: "k5", name: "K5", capacityTons: 0.5 },
          { id: "niro", name: "Niro", capacityTons: 0.4, fuelType: "Hybrid" },
          { id: "ev6", name: "EV6", capacityTons: 0.45, fuelType: "Electric" }
        ]
      }
    ]
  },
  
  // SUVs (New Type)
  {
    id: "suv",
    name: "Delivery SUVs",
    manufacturers: [
      {
        id: "toyota",
        name: "Toyota",
        models: [
          { id: "rav4", name: "RAV4", capacityTons: 0.6 },
          { id: "highlander", name: "Highlander", capacityTons: 0.75 },
          { id: "rav4_hybrid", name: "RAV4 Hybrid", capacityTons: 0.6, fuelType: "Hybrid" }
        ]
      },
      {
        id: "honda",
        name: "Honda",
        models: [
          { id: "cr_v", name: "CR-V", capacityTons: 0.6 },
          { id: "pilot", name: "Pilot", capacityTons: 0.8 },
          { id: "cr_v_hybrid", name: "CR-V Hybrid", capacityTons: 0.6, fuelType: "Hybrid" }
        ]
      },
      {
        id: "ford",
        name: "Ford",
        models: [
          { id: "escape", name: "Escape", capacityTons: 0.6 },
          { id: "explorer", name: "Explorer", capacityTons: 0.85 },
          { id: "bronco", name: "Bronco", capacityTons: 0.7 }
        ]
      },
      {
        id: "chevrolet",
        name: "Chevrolet",
        models: [
          { id: "equinox", name: "Equinox", capacityTons: 0.6 },
          { id: "tahoe", name: "Tahoe", capacityTons: 0.9 },
          { id: "blazer_ev", name: "Blazer EV", capacityTons: 0.65, fuelType: "Electric" }
        ]
      },
      {
        id: "nissan",
        name: "Nissan",
        models: [
          { id: "rogue", name: "Rogue", capacityTons: 0.6 },
          { id: "pathfinder", name: "Pathfinder", capacityTons: 0.8 },
          { id: "ariya", name: "Ariya", capacityTons: 0.65, fuelType: "Electric" }
        ]
      }
    ]
  },
  
  // MOTORCYCLES (Expanded)
  {
    id: "motorcycle",
    name: "Delivery Motorcycles",
    manufacturers: [
      {
        id: "honda",
        name: "Honda",
        models: [
          { id: "super_cub", name: "Super Cub", capacityTons: 0.1 },
          { id: "benley", name: "Benley", capacityTons: 0.12 },
          { id: "cb125f", name: "CB125F", capacityTons: 0.1 },
          { id: "pcx150", name: "PCX150", capacityTons: 0.12 }
        ]
      },
      {
        id: "yamaha",
        name: "Yamaha",
        models: [
          { id: "ybr125", name: "YBR125", capacityTons: 0.1 },
          { id: "t150", name: "T150", capacityTons: 0.12 },
          { id: "xmax_300", name: "XMAX 300", capacityTons: 0.15 },
          { id: "nmax", name: "NMAX", capacityTons: 0.12 }
        ]
      },
      {
        id: "zero",
        name: "Zero Motorcycles",
        models: [
          { id: "fxs", name: "FXS", capacityTons: 0.08, fuelType: "Electric" },
          { id: "sr", name: "SR", capacityTons: 0.09, fuelType: "Electric" },
          { id: "ds", name: "DS", capacityTons: 0.09, fuelType: "Electric" }
        ]
      },
      {
        id: "vespa",
        name: "Vespa",
        models: [
          { id: "primavera", name: "Primavera", capacityTons: 0.08 },
          { id: "gts", name: "GTS", capacityTons: 0.1 },
          { id: "elettrica", name: "Elettrica", capacityTons: 0.08, fuelType: "Electric" }
        ]
      },
      {
        id: "suzuki",
        name: "Suzuki",
        models: [
          { id: "address_110", name: "Address 110", capacityTons: 0.09 },
          { id: "burgman", name: "Burgman", capacityTons: 0.12 }
        ]
      },
      {
        id: "royal_enfield",
        name: "Royal Enfield",
        models: [
          { id: "bullet", name: "Bullet", capacityTons: 0.12 },
          { id: "classic_350", name: "Classic 350", capacityTons: 0.13 }
        ]
      }
    ]
  },
  
  // ELECTRIC LOGISTICS VEHICLES (Expanded)
  {
    id: "electric",
    name: "Electric Logistics Vehicles",
    manufacturers: [
      {
        id: "tesla",
        name: "Tesla",
        models: [
          { id: "semi", name: "Semi", capacityTons: 36, fuelType: "Electric" },
          { id: "cybertruck", name: "Cybertruck", capacityTons: 1.5, fuelType: "Electric" },
          { id: "model_y", name: "Model Y", capacityTons: 0.7, fuelType: "Electric" }
        ]
      },
      {
        id: "rivian",
        name: "Rivian",
        models: [
          { id: "edv700", name: "EDV 700", capacityTons: 2.3, fuelType: "Electric" },
          { id: "edv500", name: "EDV 500", capacityTons: 1.8, fuelType: "Electric" },
          { id: "r1t", name: "R1T", capacityTons: 0.8, fuelType: "Electric" }
        ]
      },
      {
        id: "byd",
        name: "BYD",
        models: [
          { id: "t3", name: "T3", capacityTons: 0.8, fuelType: "Electric" },
          { id: "etruck", name: "eTruck", capacityTons: 10.5, fuelType: "Electric" },
          { id: "t5", name: "T5", capacityTons: 1.5, fuelType: "Electric" }
        ]
      },
      {
        id: "arrival",
        name: "Arrival",
        models: [
          { id: "van", name: "Van", capacityTons: 2.0, fuelType: "Electric" },
          { id: "bus", name: "Bus", capacityTons: 3.5, fuelType: "Electric" }
        ]
      },
      {
        id: "workhorse",
        name: "Workhorse",
        models: [
          { id: "c1000", name: "C1000", capacityTons: 2.7, fuelType: "Electric" },
          { id: "w750", name: "W750", capacityTons: 2.2, fuelType: "Electric" }
        ]
      },
      {
        id: "lion_electric",
        name: "Lion Electric",
        models: [
          { id: "lion8", name: "Lion8", capacityTons: 25, fuelType: "Electric" },
          { id: "lion6", name: "Lion6", capacityTons: 19, fuelType: "Electric" }
        ]
      }
    ]
  },
  
  // PICKUP TRUCKS (New Type)
  {
    id: "pickup",
    name: "Pickup Trucks",
    manufacturers: [
      {
        id: "ford",
        name: "Ford",
        models: [
          { id: "f150", name: "F-150", capacityTons: 1.5 },
          { id: "ranger", name: "Ranger", capacityTons: 0.9 },
          { id: "f150_lightning", name: "F-150 Lightning", capacityTons: 1.3, fuelType: "Electric" },
          { id: "maverick", name: "Maverick", capacityTons: 0.7, fuelType: "Hybrid" }
        ]
      },
      {
        id: "chevrolet",
        name: "Chevrolet",
        models: [
          { id: "silverado", name: "Silverado", capacityTons: 1.5 },
          { id: "colorado", name: "Colorado", capacityTons: 0.9 },
          { id: "silverado_ev", name: "Silverado EV", capacityTons: 1.4, fuelType: "Electric" }
        ]
      },
      {
        id: "ram",
        name: "RAM",
        models: [
          { id: "ram_1500", name: "1500", capacityTons: 1.4 },
          { id: "ram_2500", name: "2500", capacityTons: 2.0 },
          { id: "ram_3500", name: "3500", capacityTons: 3.1 }
        ]
      },
      {
        id: "toyota",
        name: "Toyota",
        models: [
          { id: "tacoma", name: "Tacoma", capacityTons: 0.9 },
          { id: "tundra", name: "Tundra", capacityTons: 1.4 },
          { id: "tundra_hybrid", name: "Tundra Hybrid", capacityTons: 1.4, fuelType: "Hybrid" }
        ]
      },
      {
        id: "nissan",
        name: "Nissan",
        models: [
          { id: "frontier", name: "Frontier", capacityTons: 0.9 },
          { id: "titan", name: "Titan", capacityTons: 1.3 }
        ]
      },
      {
        id: "honda",
        name: "Honda",
        models: [
          { id: "ridgeline", name: "Ridgeline", capacityTons: 0.7 }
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