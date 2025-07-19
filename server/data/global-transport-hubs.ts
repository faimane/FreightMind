// Global Transport Hubs Database
// Comprehensive worldwide airports and harbours for mixed-mode transport

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  continent: string;
  coordinates: { lat: number; lng: number };
  type: 'international' | 'regional' | 'cargo';
}

export interface Harbour {
  code: string;
  name: string;
  city: string;
  country: string;
  continent: string;
  coordinates: { lat: number; lng: number };
  type: 'major' | 'regional' | 'container';
}

export const GLOBAL_AIRPORTS: Airport[] = [
  // North America - From CSV data
  { code: 'ATL', name: 'Hartsfield–Jackson Atlanta International Airport', city: 'Atlanta', country: 'United States', continent: 'North America', coordinates: { lat: 33.6407, lng: -84.4277 }, type: 'international' },
  { code: 'YYZ', name: 'Toronto Pearson International Airport', city: 'Toronto', country: 'Canada', continent: 'North America', coordinates: { lat: 43.6777, lng: -79.6248 }, type: 'international' },
  { code: 'MEX', name: 'Benito Juárez International Airport', city: 'Mexico City', country: 'Mexico', continent: 'North America', coordinates: { lat: 19.4363, lng: -99.0721 }, type: 'international' },
  // Additional North America airports
  { code: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York', country: 'USA', continent: 'North America', coordinates: { lat: 40.6413, lng: -73.7781 }, type: 'international' },
  { code: 'LAX', name: 'Los Angeles International Airport', city: 'Los Angeles', country: 'USA', continent: 'North America', coordinates: { lat: 33.9425, lng: -118.4081 }, type: 'international' },
  { code: 'ORD', name: 'Chicago O\'Hare International Airport', city: 'Chicago', country: 'USA', continent: 'North America', coordinates: { lat: 41.9742, lng: -87.9073 }, type: 'international' },
  { code: 'MIA', name: 'Miami International Airport', city: 'Miami', country: 'USA', continent: 'North America', coordinates: { lat: 25.7959, lng: -80.2870 }, type: 'international' },
  { code: 'YVR', name: 'Vancouver International Airport', city: 'Vancouver', country: 'Canada', continent: 'North America', coordinates: { lat: 49.1967, lng: -123.1815 }, type: 'international' },
  
  // Europe - From CSV data
  { code: 'CDG', name: 'Charles de Gaulle Airport', city: 'Paris', country: 'France', continent: 'Europe', coordinates: { lat: 49.0097, lng: 2.5479 }, type: 'international' },
  { code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', continent: 'Europe', coordinates: { lat: 50.0379, lng: 8.5622 }, type: 'international' },
  { code: 'LHR', name: 'Heathrow Airport', city: 'London', country: 'United Kingdom', continent: 'Europe', coordinates: { lat: 51.4700, lng: -0.4543 }, type: 'international' },
  // Additional Europe airports
  { code: 'AMS', name: 'Amsterdam Airport Schiphol', city: 'Amsterdam', country: 'Netherlands', continent: 'Europe', coordinates: { lat: 52.3105, lng: 4.7683 }, type: 'international' },
  { code: 'MAD', name: 'Adolfo Suárez Madrid–Barajas Airport', city: 'Madrid', country: 'Spain', continent: 'Europe', coordinates: { lat: 40.4839, lng: -3.5680 }, type: 'international' },
  { code: 'BCN', name: 'Barcelona-El Prat Airport', city: 'Barcelona', country: 'Spain', continent: 'Europe', coordinates: { lat: 41.2971, lng: 2.0833 }, type: 'international' },
  { code: 'VLC', name: 'Valencia Airport', city: 'Valencia', country: 'Spain', continent: 'Europe', coordinates: { lat: 39.4893, lng: -0.4816 }, type: 'international' },
  { code: 'FCO', name: 'Leonardo da Vinci–Fiumicino Airport', city: 'Rome', country: 'Italy', continent: 'Europe', coordinates: { lat: 41.8003, lng: 12.2389 }, type: 'international' },
  { code: 'ZUR', name: 'Zurich Airport', city: 'Zurich', country: 'Switzerland', continent: 'Europe', coordinates: { lat: 47.4647, lng: 8.5492 }, type: 'international' },
  { code: 'VIE', name: 'Vienna International Airport', city: 'Vienna', country: 'Austria', continent: 'Europe', coordinates: { lat: 48.1103, lng: 16.5697 }, type: 'international' },
  { code: 'SVO', name: 'Sheremetyevo International Airport', city: 'Moscow', country: 'Russia', continent: 'Europe', coordinates: { lat: 55.9728, lng: 37.4147 }, type: 'international' },
  { code: 'ARN', name: 'Stockholm Arlanda Airport', city: 'Stockholm', country: 'Sweden', continent: 'Europe', coordinates: { lat: 59.6519, lng: 17.9186 }, type: 'international' },
  { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'Turkey', continent: 'Europe', coordinates: { lat: 41.2753, lng: 28.7519 }, type: 'international' },
  
  // Asia - From CSV data  
  { code: 'PEK', name: 'Beijing Capital International Airport', city: 'Beijing', country: 'China', continent: 'Asia', coordinates: { lat: 40.0799, lng: 116.6031 }, type: 'international' },
  { code: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India', continent: 'Asia', coordinates: { lat: 28.5562, lng: 77.1000 }, type: 'international' },
  { code: 'NRT', name: 'Narita International Airport', city: 'Tokyo', country: 'Japan', continent: 'Asia', coordinates: { lat: 35.7720, lng: 140.3929 }, type: 'international' },
  // Additional Asia airports
  { code: 'HND', name: 'Haneda Airport', city: 'Tokyo', country: 'Japan', continent: 'Asia', coordinates: { lat: 35.5494, lng: 139.7798 }, type: 'international' },
  { code: 'ICN', name: 'Incheon International Airport', city: 'Seoul', country: 'South Korea', continent: 'Asia', coordinates: { lat: 37.4602, lng: 126.4407 }, type: 'international' },
  { code: 'PVG', name: 'Shanghai Pudong International Airport', city: 'Shanghai', country: 'China', continent: 'Asia', coordinates: { lat: 31.1443, lng: 121.8083 }, type: 'international' },
  { code: 'HKG', name: 'Hong Kong International Airport', city: 'Hong Kong', country: 'Hong Kong', continent: 'Asia', coordinates: { lat: 22.3080, lng: 113.9185 }, type: 'international' },
  { code: 'SIN', name: 'Singapore Changi Airport', city: 'Singapore', country: 'Singapore', continent: 'Asia', coordinates: { lat: 1.3644, lng: 103.9915 }, type: 'international' },
  { code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand', continent: 'Asia', coordinates: { lat: 13.6900, lng: 100.7501 }, type: 'international' },
  { code: 'KUL', name: 'Kuala Lumpur International Airport', city: 'Kuala Lumpur', country: 'Malaysia', continent: 'Asia', coordinates: { lat: 2.7456, lng: 101.7072 }, type: 'international' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'India', continent: 'Asia', coordinates: { lat: 19.0896, lng: 72.8656 }, type: 'international' },
  { code: 'TAS', name: 'Tashkent International Airport', city: 'Tashkent', country: 'Uzbekistan', continent: 'Asia', coordinates: { lat: 41.2579, lng: 69.2813 }, type: 'international' },
  { code: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'UAE', continent: 'Asia', coordinates: { lat: 25.2532, lng: 55.3657 }, type: 'international' },
  { code: 'DOH', name: 'Hamad International Airport', city: 'Doha', country: 'Qatar', continent: 'Asia', coordinates: { lat: 25.2731, lng: 51.6086 }, type: 'international' },
  
  // Africa - From CSV data + Ibn Battuta Airport
  { code: 'ABV', name: 'Nnamdi Azikiwe International Airport', city: 'Abuja', country: 'Nigeria', continent: 'Africa', coordinates: { lat: 9.0068, lng: 7.2631 }, type: 'international' },
  { code: 'JNB', name: 'O. R. Tambo International Airport', city: 'Johannesburg', country: 'South Africa', continent: 'Africa', coordinates: { lat: -26.1367, lng: 28.2411 }, type: 'international' },
  { code: 'CAI', name: 'Cairo International Airport', city: 'Cairo', country: 'Egypt', continent: 'Africa', coordinates: { lat: 30.1219, lng: 31.4056 }, type: 'international' },
  // CRITICAL: Ibn Battuta Airport for Tangier - MUST BE FIRST CHOICE FOR MOROCCO
  { code: 'TNG', name: 'Ibn Battuta Airport', city: 'Tangier', country: 'Morocco', continent: 'Africa', coordinates: { lat: 35.7269, lng: -5.9167 }, type: 'international' },
  { code: 'CMN', name: 'Mohammed V International Airport', city: 'Casablanca', country: 'Morocco', continent: 'Africa', coordinates: { lat: 33.3675, lng: -7.5898 }, type: 'international' },
  { code: 'AGA', name: 'Al Massira Airport', city: 'Agadir', country: 'Morocco', continent: 'Africa', coordinates: { lat: 30.3811, lng: -9.5467 }, type: 'international' },
  { code: 'CPT', name: 'Cape Town International Airport', city: 'Cape Town', country: 'South Africa', continent: 'Africa', coordinates: { lat: -33.9715, lng: 18.6021 }, type: 'international' },
  
  // South America - From CSV data
  { code: 'GRU', name: 'São Paulo/Guarulhos International Airport', city: 'São Paulo', country: 'Brazil', continent: 'South America', coordinates: { lat: -23.4356, lng: -46.4731 }, type: 'international' },
  { code: 'EZE', name: 'Ministro Pistarini International Airport', city: 'Buenos Aires', country: 'Argentina', continent: 'South America', coordinates: { lat: -34.8222, lng: -58.5358 }, type: 'international' },
  { code: 'SCL', name: 'Arturo Merino Benítez International Airport', city: 'Santiago', country: 'Chile', continent: 'South America', coordinates: { lat: -33.3928, lng: -70.7858 }, type: 'international' },
  // Additional South America airports
  { code: 'GIG', name: 'Rio de Janeiro–Galeão International Airport', city: 'Rio de Janeiro', country: 'Brazil', continent: 'South America', coordinates: { lat: -22.8090, lng: -43.2505 }, type: 'international' },
  
  // Oceania - From CSV data
  { code: 'SYD', name: 'Sydney Kingsford Smith Airport', city: 'Sydney', country: 'Australia', continent: 'Oceania', coordinates: { lat: -33.9399, lng: 151.1753 }, type: 'international' },
  { code: 'AKL', name: 'Auckland Airport', city: 'Auckland', country: 'New Zealand', continent: 'Oceania', coordinates: { lat: -37.0082, lng: 174.7850 }, type: 'international' },
  { code: 'NAN', name: 'Nadi International Airport', city: 'Nadi', country: 'Fiji', continent: 'Oceania', coordinates: { lat: -17.7554, lng: 177.4493 }, type: 'international' },
  // Additional Oceania airports
  { code: 'MEL', name: 'Melbourne Airport', city: 'Melbourne', country: 'Australia', continent: 'Oceania', coordinates: { lat: -37.6690, lng: 144.8410 }, type: 'international' }
];

export const GLOBAL_HARBOURS: Harbour[] = [
  // Europe
  { code: 'NLRTM', name: 'Port of Rotterdam', city: 'Rotterdam', country: 'Netherlands', continent: 'Europe', coordinates: { lat: 51.9244, lng: 4.4777 }, type: 'major' },
  { code: 'BEANR', name: 'Port of Antwerp', city: 'Antwerp', country: 'Belgium', continent: 'Europe', coordinates: { lat: 51.2194, lng: 4.4025 }, type: 'major' },
  { code: 'FRHLH', name: 'Port of Le Havre', city: 'Le Havre', country: 'France', continent: 'Europe', coordinates: { lat: 49.4944, lng: 0.1079 }, type: 'major' },
  { code: 'DEHAM', name: 'Port of Hamburg', city: 'Hamburg', country: 'Germany', continent: 'Europe', coordinates: { lat: 53.5511, lng: 9.9937 }, type: 'major' },
  { code: 'GBFXT', name: 'Port of Felixstowe', city: 'Felixstowe', country: 'United Kingdom', continent: 'Europe', coordinates: { lat: 51.9606, lng: 1.3511 }, type: 'major' },
  { code: 'GBSOU', name: 'Port of Southampton', city: 'Southampton', country: 'United Kingdom', continent: 'Europe', coordinates: { lat: 50.9097, lng: -1.4044 }, type: 'major' },
  { code: 'ESGTG', name: 'Port of Göteborg', city: 'Göteborg', country: 'Sweden', continent: 'Europe', coordinates: { lat: 57.7089, lng: 11.9746 }, type: 'major' },
  { code: 'ITGOA', name: 'Port of Genoa', city: 'Genoa', country: 'Italy', continent: 'Europe', coordinates: { lat: 44.4056, lng: 8.9463 }, type: 'major' },
  { code: 'ESVLC', name: 'Port of Valencia', city: 'Valencia', country: 'Spain', continent: 'Europe', coordinates: { lat: 39.4699, lng: -0.3763 }, type: 'major' },
  { code: 'RUULU', name: 'Port of St. Petersburg', city: 'St. Petersburg', country: 'Russia', continent: 'Europe', coordinates: { lat: 59.9311, lng: 30.3609 }, type: 'major' },
  
  // Asia
  { code: 'CNSHA', name: 'Port of Shanghai', city: 'Shanghai', country: 'China', continent: 'Asia', coordinates: { lat: 31.2304, lng: 121.4737 }, type: 'major' },
  { code: 'CNSZX', name: 'Port of Shenzhen', city: 'Shenzhen', country: 'China', continent: 'Asia', coordinates: { lat: 22.5431, lng: 114.0579 }, type: 'major' },
  { code: 'CNNGB', name: 'Port of Ningbo-Zhoushan', city: 'Ningbo', country: 'China', continent: 'Asia', coordinates: { lat: 29.8683, lng: 121.5440 }, type: 'major' },
  { code: 'CNQIN', name: 'Port of Qingdao', city: 'Qingdao', country: 'China', continent: 'Asia', coordinates: { lat: 36.0986, lng: 120.3719 }, type: 'major' },
  { code: 'SGSIN', name: 'Port of Singapore', city: 'Singapore', country: 'Singapore', continent: 'Asia', coordinates: { lat: 1.2966, lng: 103.8558 }, type: 'major' },
  { code: 'KRPUS', name: 'Port of Busan', city: 'Busan', country: 'South Korea', continent: 'Asia', coordinates: { lat: 35.1796, lng: 129.0756 }, type: 'major' },
  { code: 'JPYOK', name: 'Port of Yokohama', city: 'Yokohama', country: 'Japan', continent: 'Asia', coordinates: { lat: 35.4437, lng: 139.6380 }, type: 'major' },
  { code: 'JPTYO', name: 'Port of Tokyo', city: 'Tokyo', country: 'Japan', continent: 'Asia', coordinates: { lat: 35.6528, lng: 139.7594 }, type: 'major' },
  { code: 'HKHKG', name: 'Port of Hong Kong', city: 'Hong Kong', country: 'Hong Kong', continent: 'Asia', coordinates: { lat: 22.3193, lng: 114.1694 }, type: 'major' },
  { code: 'TWKHH', name: 'Port of Kaohsiung', city: 'Kaohsiung', country: 'Taiwan', continent: 'Asia', coordinates: { lat: 22.6273, lng: 120.3014 }, type: 'major' },
  { code: 'INJNP', name: 'Jawaharlal Nehru Port', city: 'Mumbai', country: 'India', continent: 'Asia', coordinates: { lat: 18.9388, lng: 72.9478 }, type: 'major' },
  { code: 'INCCU', name: 'Port of Kolkata', city: 'Kolkata', country: 'India', continent: 'Asia', coordinates: { lat: 22.5726, lng: 88.3639 }, type: 'major' },
  { code: 'AEJEA', name: 'Jebel Ali Port', city: 'Dubai', country: 'UAE', continent: 'Asia', coordinates: { lat: 25.0118, lng: 55.1370 }, type: 'major' },
  
  // Africa
  { code: 'MATNG', name: 'Tanger Med Port', city: 'Tangier', country: 'Morocco', continent: 'Africa', coordinates: { lat: 35.8983, lng: -5.4975 }, type: 'major' },
  { code: 'MACAS', name: 'Port of Casablanca', city: 'Casablanca', country: 'Morocco', continent: 'Africa', coordinates: { lat: 33.6090, lng: -7.6164 }, type: 'major' },
  { code: 'ZADUR', name: 'Port of Durban', city: 'Durban', country: 'South Africa', continent: 'Africa', coordinates: { lat: -29.8587, lng: 31.0218 }, type: 'major' },
  { code: 'ZACPT', name: 'Port of Cape Town', city: 'Cape Town', country: 'South Africa', continent: 'Africa', coordinates: { lat: -33.9249, lng: 18.4241 }, type: 'major' },
  { code: 'EGALY', name: 'Port of Alexandria', city: 'Alexandria', country: 'Egypt', continent: 'Africa', coordinates: { lat: 31.2001, lng: 29.9187 }, type: 'major' },
  { code: 'NGLAG', name: 'Port of Lagos', city: 'Lagos', country: 'Nigeria', continent: 'Africa', coordinates: { lat: 6.4474, lng: 3.3903 }, type: 'major' },
  
  // North America
  { code: 'USLAX', name: 'Port of Los Angeles', city: 'Los Angeles', country: 'USA', continent: 'North America', coordinates: { lat: 33.7361, lng: -118.2644 }, type: 'major' },
  { code: 'USLGB', name: 'Port of Long Beach', city: 'Long Beach', country: 'USA', continent: 'North America', coordinates: { lat: 33.7701, lng: -118.1937 }, type: 'major' },
  { code: 'USNYC', name: 'Port of New York and New Jersey', city: 'New York', country: 'USA', continent: 'North America', coordinates: { lat: 40.6895, lng: -74.0445 }, type: 'major' },
  { code: 'USSAV', name: 'Port of Savannah', city: 'Savannah', country: 'USA', continent: 'North America', coordinates: { lat: 32.1343, lng: -81.1212 }, type: 'major' },
  { code: 'USHOU', name: 'Port of Houston', city: 'Houston', country: 'USA', continent: 'North America', coordinates: { lat: 29.7372, lng: -95.2867 }, type: 'major' },
  { code: 'USMIA', name: 'PortMiami', city: 'Miami', country: 'USA', continent: 'North America', coordinates: { lat: 25.7741, lng: -80.1937 }, type: 'major' },
  { code: 'CAVAN', name: 'Port of Vancouver', city: 'Vancouver', country: 'Canada', continent: 'North America', coordinates: { lat: 49.2827, lng: -123.1207 }, type: 'major' },
  { code: 'CATOR', name: 'Port of Toronto', city: 'Toronto', country: 'Canada', continent: 'North America', coordinates: { lat: 43.6532, lng: -79.3832 }, type: 'major' },
  
  // South America
  { code: 'BRSST', name: 'Port of Santos', city: 'Santos', country: 'Brazil', continent: 'South America', coordinates: { lat: -23.9537, lng: -46.3207 }, type: 'major' },
  { code: 'BRRIG', name: 'Port of Rio Grande', city: 'Rio Grande', country: 'Brazil', continent: 'South America', coordinates: { lat: -32.1650, lng: -52.0998 }, type: 'major' },
  { code: 'CLVAP', name: 'Port of Valparaíso', city: 'Valparaíso', country: 'Chile', continent: 'South America', coordinates: { lat: -33.0458, lng: -71.6197 }, type: 'major' },
  { code: 'ARBUE', name: 'Port of Buenos Aires', city: 'Buenos Aires', country: 'Argentina', continent: 'South America', coordinates: { lat: -34.6118, lng: -58.3960 }, type: 'major' },
  { code: 'CLSAN', name: 'Port of San Antonio', city: 'San Antonio', country: 'Chile', continent: 'South America', coordinates: { lat: -33.5928, lng: -71.6127 }, type: 'major' },
  
  // Oceania
  { code: 'AUSYD', name: 'Port of Sydney', city: 'Sydney', country: 'Australia', continent: 'Oceania', coordinates: { lat: -33.8688, lng: 151.2093 }, type: 'major' },
  { code: 'AUMEL', name: 'Port of Melbourne', city: 'Melbourne', country: 'Australia', continent: 'Oceania', coordinates: { lat: -37.8136, lng: 144.9631 }, type: 'major' },
  { code: 'AUPER', name: 'Port of Fremantle', city: 'Perth', country: 'Australia', continent: 'Oceania', coordinates: { lat: -32.0569, lng: 115.7439 }, type: 'major' },
  { code: 'NZAKL', name: 'Port of Auckland', city: 'Auckland', country: 'New Zealand', continent: 'Oceania', coordinates: { lat: -36.8485, lng: 174.7633 }, type: 'major' }
];

// Helper functions for finding nearest transport hubs
export function findNearestAirport(lat: number, lng: number, continent?: string): Airport | null {
  let airports = GLOBAL_AIRPORTS;
  
  // Filter by continent if provided
  if (continent) {
    airports = airports.filter(airport => airport.continent === continent);
  }
  
  let nearest: Airport | null = null;
  let minDistance = Infinity;
  
  for (const airport of airports) {
    const distance = calculateDistance(lat, lng, airport.coordinates.lat, airport.coordinates.lng);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = airport;
    }
  }
  
  return nearest;
}

export function findNearestHarbour(lat: number, lng: number, continent?: string): Harbour | null {
  let harbours = GLOBAL_HARBOURS;
  
  // Filter by continent if provided
  if (continent) {
    harbours = harbours.filter(harbour => harbour.continent === continent);
  }
  
  let nearest: Harbour | null = null;
  let minDistance = Infinity;
  
  for (const harbour of harbours) {
    const distance = calculateDistance(lat, lng, harbour.coordinates.lat, harbour.coordinates.lng);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = harbour;
    }
  }
  
  return nearest;
}

// Calculate distance between two coordinates using Haversine formula
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Get country continent mapping
export function getCountryContinent(country: string): string {
  const continentMap: { [key: string]: string } = {
    // Europe
    'United Kingdom': 'Europe', 'France': 'Europe', 'Germany': 'Europe', 'Netherlands': 'Europe',
    'Belgium': 'Europe', 'Spain': 'Europe', 'Italy': 'Europe', 'Switzerland': 'Europe',
    'Austria': 'Europe', 'Sweden': 'Europe', 'Norway': 'Europe', 'Denmark': 'Europe',
    'Russia': 'Europe', 'Poland': 'Europe', 'Czech Republic': 'Europe', 'Hungary': 'Europe',
    
    // North America
    'USA': 'North America', 'Canada': 'North America', 'Mexico': 'North America',
    
    // Asia
    'China': 'Asia', 'Japan': 'Asia', 'South Korea': 'Asia', 'India': 'Asia',
    'Singapore': 'Asia', 'Malaysia': 'Asia', 'Thailand': 'Asia', 'Indonesia': 'Asia',
    'UAE': 'Asia', 'Qatar': 'Asia', 'Saudi Arabia': 'Asia', 'Turkey': 'Asia',
    'Uzbekistan': 'Asia', 'Kazakhstan': 'Asia', 'Iran': 'Asia', 'Iraq': 'Asia',
    
    // Africa
    'Morocco': 'Africa', 'Egypt': 'Africa', 'South Africa': 'Africa', 'Nigeria': 'Africa',
    'Kenya': 'Africa', 'Ghana': 'Africa', 'Algeria': 'Africa', 'Tunisia': 'Africa',
    
    // South America
    'Brazil': 'South America', 'Argentina': 'South America', 'Chile': 'South America',
    'Peru': 'South America', 'Colombia': 'South America', 'Venezuela': 'South America',
    
    // Oceania
    'Australia': 'Oceania', 'New Zealand': 'Oceania', 'Fiji': 'Oceania'
  };
  
  return continentMap[country] || 'Unknown';
}