// Static sample data for seaports and airports
// This can be used for testing until real API integrations are implemented

export interface Seaport {
  name: string;
  code: string; // UN/LOCODE
  country: string;
  city: string;
  latitude: number;
  longitude: number;
}

export interface Airport {
  name: string;
  iata: string; // IATA code
  country: string;
  city: string;
  latitude: number;
  longitude: number;
}

export const seaports: Seaport[] = [
  // European Ports
  { name: "Port of Rotterdam", code: "NLRTM", country: "Netherlands", city: "Rotterdam", latitude: 51.9244, longitude: 4.4777 },
  { name: "Port of Antwerp", code: "BEANR", country: "Belgium", city: "Antwerp", latitude: 51.2194, longitude: 4.4025 },
  { name: "Port of Hamburg", code: "DEHAM", country: "Germany", city: "Hamburg", latitude: 53.5488, longitude: 9.9872 },
  { name: "Port of Barcelona", code: "ESBCN", country: "Spain", city: "Barcelona", latitude: 41.3851, longitude: 2.1734 },
  { name: "Port of Valencia", code: "ESVLC", country: "Spain", city: "Valencia", latitude: 39.4699, longitude: -0.3763 },
  { name: "Port of Marseille", code: "FRMRS", country: "France", city: "Marseille", latitude: 43.2965, longitude: 5.3698 },
  { name: "Port of Le Havre", code: "FRLEH", country: "France", city: "Le Havre", latitude: 49.4944, longitude: 0.1079 },
  { name: "Port of Genoa", code: "ITGOA", country: "Italy", city: "Genoa", latitude: 44.4056, longitude: 8.9463 },
  { name: "Port of London", code: "GBLON", country: "United Kingdom", city: "London", latitude: 51.5074, longitude: -0.1278 },
  
  // North African Ports
  { name: "Port of Tangier Med", code: "MAPTM", country: "Morocco", city: "Tangier", latitude: 35.8836, longitude: -5.8092 },
  { name: "Port of Casablanca", code: "MACAS", country: "Morocco", city: "Casablanca", latitude: 33.5731, longitude: -7.5898 },
  { name: "Port of Agadir", code: "MAAGA", country: "Morocco", city: "Agadir", latitude: 30.4278, longitude: -9.5981 },
  
  // North American Ports
  { name: "Port of Los Angeles", code: "USLAX", country: "USA", city: "Los Angeles", latitude: 33.7465, longitude: -118.2434 },
  { name: "Port of New York and New Jersey", code: "USNYC", country: "USA", city: "New York", latitude: 40.6782, longitude: -74.0442 },
  { name: "Port of Miami", code: "USMIA", country: "USA", city: "Miami", latitude: 25.7617, longitude: -80.1918 },
  { name: "Port of Houston", code: "USHOU", country: "USA", city: "Houston", latitude: 29.7604, longitude: -95.3698 },
  { name: "Port of Seattle", code: "USSEA", country: "USA", city: "Seattle", latitude: 47.6062, longitude: -122.3321 },
  
  // Canadian Ports
  { name: "Port of Vancouver", code: "CAVAN", country: "Canada", city: "Vancouver", latitude: 49.2827, longitude: -123.1207 },
  { name: "Port of Montreal", code: "CAMTR", country: "Canada", city: "Montreal", latitude: 45.5017, longitude: -73.5673 },
  { name: "Port of Toronto", code: "CATOR", country: "Canada", city: "Toronto", latitude: 43.6532, longitude: -79.3832 },
  
  // Asian Ports
  { name: "Port of Shanghai", code: "CNSHA", country: "China", city: "Shanghai", latitude: 31.2304, longitude: 121.4737 },
  { name: "Port of Singapore", code: "SGSIN", country: "Singapore", city: "Singapore", latitude: 1.2966, longitude: 103.7764 },
  { name: "Port of Hong Kong", code: "HKHKG", country: "Hong Kong", city: "Hong Kong", latitude: 22.3193, longitude: 114.1694 },
  { name: "Port of Dubai", code: "AEDXB", country: "UAE", city: "Dubai", latitude: 25.2048, longitude: 55.2708 },
];

export const airports: Airport[] = [
  // European Airports
  { name: "Heathrow Airport", iata: "LHR", country: "United Kingdom", city: "London", latitude: 51.4700, longitude: -0.4543 },
  { name: "Charles de Gaulle Airport", iata: "CDG", country: "France", city: "Paris", latitude: 49.0097, longitude: 2.5479 },
  { name: "Frankfurt am Main Airport", iata: "FRA", country: "Germany", city: "Frankfurt", latitude: 50.0263, longitude: 8.5431 },
  { name: "Amsterdam Airport Schiphol", iata: "AMS", country: "Netherlands", city: "Amsterdam", latitude: 52.3105, longitude: 4.7683 },
  { name: "Madrid-Barajas Airport", iata: "MAD", country: "Spain", city: "Madrid", latitude: 40.4719, longitude: -3.5626 },
  { name: "Barcelona-El Prat Airport", iata: "BCN", country: "Spain", city: "Barcelona", latitude: 41.2971, longitude: 2.0785 },
  { name: "Munich Airport", iata: "MUC", country: "Germany", city: "Munich", latitude: 48.3538, longitude: 11.7861 },
  { name: "Rome Fiumicino Airport", iata: "FCO", country: "Italy", city: "Rome", latitude: 41.8003, longitude: 12.2389 },
  
  // North African Airports
  { name: "Mohammed V International Airport", iata: "CMN", country: "Morocco", city: "Casablanca", latitude: 33.3675, longitude: -7.5898 },
  { name: "Rabat-Salé Airport", iata: "RBA", country: "Morocco", city: "Rabat", latitude: 34.0515, longitude: -6.7515 },
  { name: "Agadir-Al Massira Airport", iata: "AGA", country: "Morocco", city: "Agadir", latitude: 30.3250, longitude: -9.4131 },
  { name: "Tangier Ibn Battuta Airport", iata: "TNG", country: "Morocco", city: "Tangier", latitude: 35.7267, longitude: -5.9169 },
  
  // North American Airports
  { name: "John F. Kennedy International Airport", iata: "JFK", country: "USA", city: "New York", latitude: 40.6413, longitude: -73.7781 },
  { name: "Los Angeles International Airport", iata: "LAX", country: "USA", city: "Los Angeles", latitude: 33.9425, longitude: -118.4081 },
  { name: "O'Hare International Airport", iata: "ORD", country: "USA", city: "Chicago", latitude: 41.9742, longitude: -87.9073 },
  { name: "Miami International Airport", iata: "MIA", country: "USA", city: "Miami", latitude: 25.7957, longitude: -80.2870 },
  { name: "Dallas/Fort Worth International Airport", iata: "DFW", country: "USA", city: "Dallas", latitude: 32.8968, longitude: -97.0380 },
  { name: "Seattle-Tacoma International Airport", iata: "SEA", country: "USA", city: "Seattle", latitude: 47.4502, longitude: -122.3088 },
  { name: "Denver International Airport", iata: "DEN", country: "USA", city: "Denver", latitude: 39.8561, longitude: -104.6737 },
  { name: "Ted Stevens Anchorage International Airport", iata: "ANC", country: "USA", city: "Anchorage", latitude: 61.2181, longitude: -149.9003 },
  
  // Canadian Airports
  { name: "Vancouver International Airport", iata: "YVR", country: "Canada", city: "Vancouver", latitude: 49.1967, longitude: -123.1815 },
  { name: "Toronto Pearson International Airport", iata: "YYZ", country: "Canada", city: "Toronto", latitude: 43.6777, longitude: -79.6248 },
  { name: "Montreal-Pierre Elliott Trudeau International Airport", iata: "YUL", country: "Canada", city: "Montreal", latitude: 45.4706, longitude: -73.7408 },
  
  // Asian Airports
  { name: "Shanghai Pudong International Airport", iata: "PVG", country: "China", city: "Shanghai", latitude: 31.1443, longitude: 121.8083 },
  { name: "Singapore Changi Airport", iata: "SIN", country: "Singapore", city: "Singapore", latitude: 1.3644, longitude: 103.9915 },
  { name: "Hong Kong International Airport", iata: "HKG", country: "Hong Kong", city: "Hong Kong", latitude: 22.3080, longitude: 113.9185 },
  { name: "Dubai International Airport", iata: "DXB", country: "UAE", city: "Dubai", latitude: 25.2532, longitude: 55.3657 },
];

// Helper functions
export function findSeaportByCode(code: string): Seaport | undefined {
  return seaports.find(port => port.code.toLowerCase() === code.toLowerCase());
}

export function findSeaportByName(name: string): Seaport | undefined {
  return seaports.find(port => port.name.toLowerCase().includes(name.toLowerCase()));
}

export function findAirportByIATA(iata: string): Airport | undefined {
  return airports.find(airport => airport.iata.toLowerCase() === iata.toLowerCase());
}

export function findAirportByName(name: string): Airport | undefined {
  return airports.find(airport => airport.name.toLowerCase().includes(name.toLowerCase()));
}

export function findNearestSeaport(city: string, country?: string): Seaport | undefined {
  const searchTerm = city.toLowerCase();
  
  // Enhanced matching - extract key terms from full addresses
  const extractCityName = (input: string): string => {
    return input
      .toLowerCase()
      .replace(/port of /g, '')
      .replace(/international airport/g, '')
      .replace(/airport/g, '')
      .replace(/seaport/g, '')
      .replace(/harbor/g, '')
      .replace(/harbour/g, '')
      .replace(/\d+.*?(st|nd|rd|th|ave|avenue|street|road|blvd|boulevard).*/g, '') // Remove street addresses
      .split(',')[0] // Take first part before comma
      .trim();
  };
  
  const cleanedSearch = extractCityName(searchTerm);
  
  // First try exact city name match
  let port = seaports.find(p => p.city.toLowerCase() === cleanedSearch);
  if (port) return port;
  
  // Try partial matching
  port = seaports.find(p => p.city.toLowerCase().includes(cleanedSearch) || cleanedSearch.includes(p.city.toLowerCase()));
  if (port) return port;
  
  // Enhanced regional matching for US ports
  if (cleanedSearch.includes('miami') || searchTerm.includes('florida')) {
    return seaports.find(p => p.code === 'USMIA'); // Miami
  }
  if (cleanedSearch.includes('new york') || cleanedSearch.includes('nyc') || searchTerm.includes('manhattan')) {
    return seaports.find(p => p.code === 'USNYC'); // New York
  }
  if (cleanedSearch.includes('los angeles') || cleanedSearch.includes('la') || searchTerm.includes('california')) {
    return seaports.find(p => p.code === 'USLAX'); // Los Angeles
  }
  if (cleanedSearch.includes('houston') || searchTerm.includes('texas')) {
    return seaports.find(p => p.code === 'USHOU'); // Houston
  }
  if (cleanedSearch.includes('seattle') || searchTerm.includes('washington')) {
    return seaports.find(p => p.code === 'USSEA'); // Seattle
  }
  
  // Canadian ports
  if (cleanedSearch.includes('vancouver') || searchTerm.includes('vancouver') || searchTerm.includes('british columbia') || searchTerm.includes('bc')) {
    return seaports.find(p => p.code === 'CAVAN'); // Vancouver
  }
  if (cleanedSearch.includes('montreal') || searchTerm.includes('quebec')) {
    return seaports.find(p => p.code === 'CAMTR'); // Montreal
  }
  if (cleanedSearch.includes('toronto') || searchTerm.includes('ontario')) {
    return seaports.find(p => p.code === 'CATOR'); // Toronto
  }
  
  // International ports
  if (searchTerm.includes('morocco') || searchTerm.includes('tangier') || searchTerm.includes('casablanca')) {
    return seaports.find(p => p.code === 'MAPTM'); // Tangier Med
  }
  if (searchTerm.includes('spain') || searchTerm.includes('madrid') || searchTerm.includes('barcelona')) {
    return seaports.find(p => p.code === 'ESBCN'); // Barcelona
  }
  if (searchTerm.includes('france') || searchTerm.includes('paris')) {
    return seaports.find(p => p.code === 'FRLEH'); // Le Havre
  }
  if (searchTerm.includes('netherlands') || searchTerm.includes('amsterdam') || searchTerm.includes('rotterdam')) {
    return seaports.find(p => p.code === 'NLRTM'); // Rotterdam
  }
  if (searchTerm.includes('germany') || searchTerm.includes('berlin') || searchTerm.includes('hamburg')) {
    return seaports.find(p => p.code === 'DEHAM'); // Hamburg
  }
  if (searchTerm.includes('uk') || searchTerm.includes('england') || searchTerm.includes('london')) {
    return seaports.find(p => p.code === 'GBLON'); // London
  }
  if (searchTerm.includes('dubai') || searchTerm.includes('uae')) {
    return seaports.find(p => p.code === 'AEDXB'); // Dubai
  }
  if (searchTerm.includes('singapore')) {
    return seaports.find(p => p.code === 'SGSIN'); // Singapore
  }
  if (searchTerm.includes('hong kong')) {
    return seaports.find(p => p.code === 'HKHKG'); // Hong Kong
  }
  if (searchTerm.includes('shanghai') || searchTerm.includes('china')) {
    return seaports.find(p => p.code === 'CNSHA'); // Shanghai
  }
  
  return undefined;
}

export function findNearestAirport(city: string, country?: string): Airport | undefined {
  const searchTerm = city.toLowerCase();
  
  // Enhanced matching - extract key terms from full addresses
  const extractCityName = (input: string): string => {
    return input
      .toLowerCase()
      .replace(/international airport/g, '')
      .replace(/airport/g, '')
      .replace(/john f\.? kennedy/g, 'new york') // Handle JFK specifically
      .replace(/jfk/g, 'new york')
      .replace(/lax/g, 'los angeles')
      .replace(/ord/g, 'chicago')
      .replace(/mia/g, 'miami')
      .replace(/\d+.*?(st|nd|rd|th|ave|avenue|street|road|blvd|boulevard).*/g, '') // Remove street addresses
      .split(',')[0] // Take first part before comma
      .trim();
  };
  
  const cleanedSearch = extractCityName(searchTerm);
  
  // First try exact city name match
  let airport = airports.find(a => a.city.toLowerCase() === cleanedSearch);
  if (airport) return airport;
  
  // Try partial matching
  airport = airports.find(a => a.city.toLowerCase().includes(cleanedSearch) || cleanedSearch.includes(a.city.toLowerCase()));
  if (airport) return airport;
  
  // Enhanced US airport matching
  if (cleanedSearch.includes('new york') || cleanedSearch.includes('nyc') || cleanedSearch.includes('manhattan') || searchTerm.includes('jfk')) {
    return airports.find(a => a.iata === 'JFK'); // JFK
  }
  if (cleanedSearch.includes('los angeles') || cleanedSearch.includes('la') || searchTerm.includes('lax') || searchTerm.includes('california')) {
    return airports.find(a => a.iata === 'LAX'); // LAX
  }
  if (cleanedSearch.includes('miami') || searchTerm.includes('florida') || searchTerm.includes('mia')) {
    return airports.find(a => a.iata === 'MIA'); // Miami
  }
  if (cleanedSearch.includes('chicago') || searchTerm.includes('illinois') || searchTerm.includes('ord')) {
    return airports.find(a => a.iata === 'ORD'); // O'Hare
  }
  if (cleanedSearch.includes('dallas') || searchTerm.includes('texas') || searchTerm.includes('dfw')) {
    return airports.find(a => a.iata === 'DFW'); // Dallas
  }
  if (cleanedSearch.includes('seattle') || searchTerm.includes('washington') || searchTerm.includes('sea')) {
    return airports.find(a => a.iata === 'SEA'); // Seattle
  }
  if (cleanedSearch.includes('denver') || searchTerm.includes('colorado') || searchTerm.includes('den')) {
    return airports.find(a => a.iata === 'DEN'); // Denver
  }
  
  // Canadian airports
  if (cleanedSearch.includes('vancouver') || searchTerm.includes('vancouver') || searchTerm.includes('british columbia') || searchTerm.includes('bc')) {
    return airports.find(a => a.iata === 'YVR'); // Vancouver
  }
  if (cleanedSearch.includes('toronto') || searchTerm.includes('ontario')) {
    return airports.find(a => a.iata === 'YYZ'); // Toronto
  }
  if (cleanedSearch.includes('montreal') || searchTerm.includes('quebec')) {
    return airports.find(a => a.iata === 'YUL'); // Montreal
  }
  
  // International airports
  if (searchTerm.includes('morocco') || searchTerm.includes('casablanca')) {
    return airports.find(a => a.iata === 'CMN'); // Mohammed V
  }
  if (searchTerm.includes('tangier')) {
    return airports.find(a => a.iata === 'TNG'); // Tangier
  }
  if (searchTerm.includes('agadir')) {
    return airports.find(a => a.iata === 'AGA'); // Agadir
  }
  if (searchTerm.includes('rabat')) {
    return airports.find(a => a.iata === 'RBA'); // Rabat
  }
  if (searchTerm.includes('spain') || searchTerm.includes('madrid')) {
    return airports.find(a => a.iata === 'MAD'); // Madrid
  }
  if (searchTerm.includes('barcelona')) {
    return airports.find(a => a.iata === 'BCN'); // Barcelona
  }
  if (searchTerm.includes('france') || searchTerm.includes('paris')) {
    return airports.find(a => a.iata === 'CDG'); // Charles de Gaulle
  }
  if (searchTerm.includes('netherlands') || searchTerm.includes('amsterdam')) {
    return airports.find(a => a.iata === 'AMS'); // Schiphol
  }
  if (searchTerm.includes('germany') || searchTerm.includes('berlin') || searchTerm.includes('frankfurt')) {
    return airports.find(a => a.iata === 'FRA'); // Frankfurt
  }
  if (searchTerm.includes('uk') || searchTerm.includes('england') || searchTerm.includes('london')) {
    return airports.find(a => a.iata === 'LHR'); // Heathrow
  }
  if (searchTerm.includes('new york')) {
    return airports.find(a => a.iata === 'JFK'); // JFK
  }
  if (searchTerm.includes('los angeles') || searchTerm.includes('california')) {
    return airports.find(a => a.iata === 'LAX'); // LAX
  }
  
  return undefined;
}

// Haversine formula for calculating distance between two coordinates
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in kilometers
  return Math.round(distance);
}