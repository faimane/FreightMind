// Comprehensive vehicle database for Fleet Management
export const VEHICLE_BRANDS = {
  trucks: {
    'Volvo': [
      'FH', 'FH16', 'FM', 'FMX', 'FL', 'FE', 'VNL', 'VNR', 'VAH', 'VHD'
    ],
    'Mercedes-Benz': [
      'Actros', 'Arocs', 'Atego', 'Econic', 'Unimog', 'Axor', 'Antos', 'Zetros'
    ],
    'Scania': [
      'R-Series', 'S-Series', 'P-Series', 'G-Series', 'L-Series', 'XT-Series'
    ],
    'MAN': [
      'TGX', 'TGS', 'TGM', 'TGL', 'TGE'
    ],
    'DAF': [
      'XF', 'CF', 'LF', 'XG', 'XG+'
    ],
    'Iveco': [
      'Stralis', 'Trakker', 'Eurocargo', 'Daily', 'S-Way', 'T-Way', 'X-Way'
    ],
    'Renault Trucks': [
      'T', 'C', 'K', 'D', 'Master'
    ],
    'Peterbilt': [
      '389', '567', '579', '348', '365', '367', '520', '536', '548'
    ],
    'Kenworth': [
      'W990', 'T880', 'T680', 'T800', 'W900', 'T370', 'T470', 'K370'
    ],
    'Freightliner': [
      'Cascadia', 'Columbia', 'Coronado', 'Century Class', 'Argosy', 'M2 106', 'Business Class M2'
    ],
    'Mack': [
      'Anthem', 'Pinnacle', 'Granite', 'TerraPro', 'Titan', 'LR'
    ],
    'International': [
      'LT Series', 'RH Series', 'HX Series', 'MV Series', 'CV Series', 'WorkStar'
    ],
    'Western Star': [
      '4700', '4900', '5700', '6900'
    ],
    'Isuzu': [
      'FVR', 'FVM', 'FVZ', 'GVR', 'CXZ', 'ELF', 'NPR', 'NQR', 'FRR'
    ],
    'Mitsubishi Fuso': [
      'Super Great', 'Fighter', 'Canter', 'eCanter'
    ],
    'Hino': [
      '700 Series', '500 Series', '300 Series', '195', '238', '268', '338', '358'
    ],
    'UD Trucks': [
      'Quon', 'Condor', 'Croner'
    ],
    'Tata': [
      'Prima', 'Signa', 'Ultra', 'LPT', 'SFC', 'Ace'
    ],
    'Ashok Leyland': [
      'Captain', 'Boss', 'Guru', 'Partner', 'Stallion', 'U-Truck'
    ],
    'BharatBenz': [
      '1623', '2823', '3123', '4928', '5528'
    ],
    'KAMAZ': [
      '5490', '65206', '6520', '4308', '43118'
    ],
    'Dongfeng': [
      'Tianlong', 'Tianjin', 'Xiaokang', 'Captain'
    ],
    'Sinotruk': [
      'HOWO', 'Steyr', 'Sitrak'
    ],
    'FAW': [
      'Jiefang J6', 'Jiefang J7', 'Tiger V'
    ],
    'Foton': [
      'Auman', 'Aumark', 'Ollin', 'View'
    ],
    'JAC': [
      'Gallop', 'Sunray', 'Refine'
    ]
  },
  motorcycles: {
    'Honda': [
      'Gold Wing', 'Africa Twin', 'CB650R', 'CBR600RR', 'PCX150'
    ],
    'Yamaha': [
      'MT-07', 'MT-09', 'R6', 'R1', 'TMAX', 'Ténéré 700'
    ],
    'BMW': [
      'R 1250 GS', 'F 850 GS', 'C 400 X', 'K 1600 GT'
    ],
    'Ducati': [
      'Multistrada V4', 'Monster', 'Panigale V4', 'Scrambler'
    ],
    'Kawasaki': [
      'Ninja ZX-10R', 'Z900', 'Versys-X 300', 'W800'
    ],
    'Harley-Davidson': [
      'Street Glide', 'Road King', 'Sportster S', 'Pan America'
    ],
    'KTM': [
      '1290 Super Adventure', '690 Duke', '390 Adventure', 'RC 390'
    ],
    'Royal Enfield': [
      'Himalayan', 'Classic 350', 'Meteor 350', 'Interceptor 650'
    ]
  },
  drones: {
    'DJI': [
      'Matrice 300 RTK', 'Matrice 600 Pro', 'Phantom 4 RTK', 'Mavic 3 Enterprise', 'FlyCart 30'
    ],
    'Autel': [
      'EVO Max 4T', 'EVO II Pro', 'Alpha', 'Dragonfish'
    ],
    'Parrot': [
      'ANAFI USA', 'ANAFI Ai', 'Bluegrass Fields', 'Sequoia+'
    ],
    'Skydio': [
      'X2D', 'X2E', 'S2+'
    ],
    'Flytrex': [
      'F1000', 'Delivery Drone'
    ],
    'Wing': [
      'Delivery UAV'
    ],
    'Amazon': [
      'Prime Air MK27'
    ],
    'Zipline': [
      'Platform 2'
    ]
  },
  boats: {
    'Rigid Inflatable Boats': [
      'Zodiac Pro', 'Avon Searider', 'Highfield Ocean Master'
    ],
    'Patrol Boats': [
      'Boston Whaler Justice', 'Safe Boat Defender', 'Metal Shark Fearless'
    ],
    'Work Boats': [
      'Munson Landing Craft', 'Armstrong Marine', 'Lake Assault Boats'
    ]
  },
  aircraft: {
    'Cessna': [
      '172 Skyhawk', '208 Caravan', 'Citation CJ3+'
    ],
    'Piper': [
      'Cherokee', 'Seneca', 'Meridian'
    ],
    'Beechcraft': [
      'King Air 350', 'Baron G58', 'Bonanza G36'
    ],
    'Bell': [
      '407GXi', '429', '505 Jet Ranger X'
    ],
    'Airbus': [
      'H125', 'H130', 'H145'
    ]
  },
  vans: {
    'Mercedes-Benz': [
      'Sprinter', 'Vito', 'Citan', 'eVito', 'eSprinter'
    ],
    'Ford': [
      'Transit', 'Transit Custom', 'Transit Connect', 'E-Transit'
    ],
    'Volkswagen': [
      'Crafter', 'Caddy', 'ABT e-Caddy', 'e-Crafter'
    ],
    'Iveco': [
      'Daily', 'eDaily'
    ],
    'Renault': [
      'Master', 'Trafic', 'Kangoo', 'Master E-Tech'
    ],
    'Peugeot': [
      'Boxer', 'Expert', 'Partner', 'e-Boxer', 'e-Expert', 'e-Partner'
    ],
    'Citroën': [
      'Jumper', 'Jumpy', 'Berlingo', 'ë-Jumper', 'ë-Jumpy', 'ë-Berlingo'
    ],
    'Fiat': [
      'Ducato', 'Scudo', 'Doblo', 'E-Ducato', 'E-Scudo'
    ],
    'Opel/Vauxhall': [
      'Movano', 'Vivaro', 'Combo', 'Movano-e', 'Vivaro-e', 'Combo-e'
    ],
    'Nissan': [
      'NV200', 'NV300', 'NV400', 'e-NV200'
    ],
    'Toyota': [
      'Hiace', 'Proace', 'Proace City'
    ],
    'Hyundai': [
      'H350', 'H-1', 'Porter'
    ],
    'Kia': [
      'K2500', 'K2700', 'Bongo'
    ],
    'Chevrolet': [
      'Express', 'City Express'
    ],
    'GMC': [
      'Savana'
    ],
    'Ram': [
      'ProMaster', 'ProMaster City'
    ],
    'Isuzu': [
      'D-Max', 'N-Series'
    ],
    'LDV': [
      'V80', 'G10', 'T60'
    ],
    'Maxus': [
      'Deliver 9', 'eDeliver 9', 'T90'
    ]
  }
};

export const FUEL_TYPES = [
  'Diesel',
  'Gasoline',
  'Electric',
  'Hybrid',
  'CNG',
  'LNG',
  'Hydrogen'
];

export const VEHICLE_STATUSES = [
  'Available',
  'In Transit',
  'Maintenance',
  'Out of Service',
  'Reserved'
];

export const VEHICLE_TYPES = [
  // Trucks
  'Light Commercial Vehicle',
  'Medium Truck',
  'Heavy Truck',
  'Extra Heavy Truck',
  'Box Truck',
  'Flatbed Truck',
  'Refrigerated Truck',
  'Tanker Truck',
  'Semi-Trailer',
  'Container Truck',
  'Dump Truck',
  'Tow Truck',
  
  // Vans
  'Cargo Van',
  'Panel Van',
  'Delivery Van',
  'Mini Van',
  'Passenger Van',
  'Refrigerated Van',
  
  // Motorcycles
  'Delivery Motorcycle',
  'Courier Bike',
  'Scooter',
  'Sport Motorcycle',
  'Touring Motorcycle',
  'Adventure Motorcycle',
  
  // Drones
  'Delivery Drone',
  'Surveillance Drone',
  'Heavy Lift Drone',
  'Medical Drone',
  'Inspection Drone',
  
  // Boats
  'Cargo Boat',
  'Patrol Boat',
  'Work Boat',
  'Ferry',
  'Rigid Inflatable Boat',
  
  // Aircraft
  'Cargo Aircraft',
  'Helicopter',
  'Light Aircraft',
  'Transport Helicopter',
  
  // Specialty Vehicles
  'Emergency Vehicle',
  'Mobile Workshop',
  'Mobile Office',
  'Food Truck',
  'Mobile Crane'
];

// Helper functions
export const getBrandsByVehicleType = (type: 'trucks' | 'vans' | 'motorcycles' | 'drones' | 'boats' | 'aircraft') => {
  return Object.keys(VEHICLE_BRANDS[type]);
};

export const getModelsByBrand = (vehicleType: 'trucks' | 'vans' | 'motorcycles' | 'drones' | 'boats' | 'aircraft', brand: string) => {
  const brandData = VEHICLE_BRANDS[vehicleType] as Record<string, string[]>;
  return brandData[brand] || [];
};

export const getAllBrands = () => {
  return [
    ...Object.keys(VEHICLE_BRANDS.trucks),
    ...Object.keys(VEHICLE_BRANDS.vans),
    ...Object.keys(VEHICLE_BRANDS.motorcycles),
    ...Object.keys(VEHICLE_BRANDS.drones),
    ...Object.keys(VEHICLE_BRANDS.boats),
    ...Object.keys(VEHICLE_BRANDS.aircraft)
  ].sort();
};

// Get vehicle types by category
export const getVehicleTypesByCategory = (category: 'trucks' | 'vans' | 'motorcycles' | 'drones' | 'boats' | 'aircraft'): string[] => {
  const categoryTypes = {
    trucks: ['Light Commercial Vehicle', 'Medium Truck', 'Heavy Truck', 'Extra Heavy Truck', 'Box Truck', 'Flatbed Truck', 'Refrigerated Truck', 'Tanker Truck', 'Semi-Trailer', 'Container Truck', 'Dump Truck', 'Tow Truck'],
    vans: ['Cargo Van', 'Panel Van', 'Delivery Van', 'Mini Van', 'Passenger Van', 'Refrigerated Van'],
    motorcycles: ['Delivery Motorcycle', 'Courier Bike', 'Scooter', 'Sport Motorcycle', 'Touring Motorcycle', 'Adventure Motorcycle'],
    drones: ['Delivery Drone', 'Surveillance Drone', 'Heavy Lift Drone', 'Medical Drone', 'Inspection Drone'],
    boats: ['Cargo Boat', 'Patrol Boat', 'Work Boat', 'Ferry', 'Rigid Inflatable Boat'],
    aircraft: ['Cargo Aircraft', 'Helicopter', 'Light Aircraft', 'Transport Helicopter']
  };
  
  return categoryTypes[category] || [];
};

// Get vehicle category from vehicle type
export const getVehicleCategory = (vehicleType: string): 'trucks' | 'vans' | 'motorcycles' | 'drones' | 'boats' | 'aircraft' => {
  const truckTypes = ['Light Commercial Vehicle', 'Medium Truck', 'Heavy Truck', 'Extra Heavy Truck', 'Box Truck', 'Flatbed Truck', 'Refrigerated Truck', 'Tanker Truck', 'Semi-Trailer', 'Container Truck', 'Dump Truck', 'Tow Truck'];
  const vanTypes = ['Cargo Van', 'Panel Van', 'Delivery Van', 'Mini Van', 'Passenger Van', 'Refrigerated Van'];
  const motorcycleTypes = ['Delivery Motorcycle', 'Courier Bike', 'Scooter', 'Sport Motorcycle', 'Touring Motorcycle', 'Adventure Motorcycle'];
  const droneTypes = ['Delivery Drone', 'Surveillance Drone', 'Heavy Lift Drone', 'Medical Drone', 'Inspection Drone'];
  const boatTypes = ['Cargo Boat', 'Patrol Boat', 'Work Boat', 'Ferry', 'Rigid Inflatable Boat'];
  const aircraftTypes = ['Cargo Aircraft', 'Helicopter', 'Light Aircraft', 'Transport Helicopter'];
  
  if (truckTypes.includes(vehicleType)) return 'trucks';
  if (vanTypes.includes(vehicleType)) return 'vans';
  if (motorcycleTypes.includes(vehicleType)) return 'motorcycles';
  if (droneTypes.includes(vehicleType)) return 'drones';
  if (boatTypes.includes(vehicleType)) return 'boats';
  if (aircraftTypes.includes(vehicleType)) return 'aircraft';
  
  return 'trucks'; // Default fallback
};