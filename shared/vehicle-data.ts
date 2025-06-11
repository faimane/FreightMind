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
  'Light Commercial Vehicle',
  'Medium Truck',
  'Heavy Truck',
  'Extra Heavy Truck',
  'Cargo Van',
  'Panel Van',
  'Box Truck',
  'Flatbed Truck',
  'Refrigerated Truck',
  'Tanker Truck',
  'Semi-Trailer',
  'Container Truck'
];

// Helper functions
export const getBrandsByVehicleType = (type: 'trucks' | 'vans') => {
  return Object.keys(VEHICLE_BRANDS[type]);
};

export const getModelsByBrand = (vehicleType: 'trucks' | 'vans', brand: string) => {
  const brandData = VEHICLE_BRANDS[vehicleType] as Record<string, string[]>;
  return brandData[brand] || [];
};

export const getAllBrands = () => {
  return [
    ...Object.keys(VEHICLE_BRANDS.trucks),
    ...Object.keys(VEHICLE_BRANDS.vans)
  ].sort();
};