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
  icao?: string; // ICAO code (optional)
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
  { name: "Port of Felixstowe", code: "GBFXT", country: "United Kingdom", city: "Felixstowe", latitude: 51.9640, longitude: 1.3518 },
  { name: "Port of Bremerhaven", code: "DEBRV", country: "Germany", city: "Bremerhaven", latitude: 53.5395, longitude: 8.5809 },
  { name: "Port of Algeciras", code: "ESALG", country: "Spain", city: "Algeciras", latitude: 36.1408, longitude: -5.4526 },
  { name: "Port of Piraeus", code: "GRPIR", country: "Greece", city: "Athens", latitude: 37.9755, longitude: 23.7348 },
  { name: "Port of Gdansk", code: "PLGDN", country: "Poland", city: "Gdansk", latitude: 54.3520, longitude: 18.6466 },
  
  // North African Ports
  { name: "Port of Tangier Med", code: "MAPTM", country: "Morocco", city: "Tangier", latitude: 35.8836, longitude: -5.8092 },
  { name: "Port of Casablanca", code: "MACAS", country: "Morocco", city: "Casablanca", latitude: 33.5731, longitude: -7.5898 },
  { name: "Port of Agadir", code: "MAAGA", country: "Morocco", city: "Agadir", latitude: 30.4278, longitude: -9.5981 },
  
  // North American Ports - USA
  { name: "Port of Los Angeles", code: "USLAX", country: "USA", city: "Los Angeles", latitude: 33.7361, longitude: -118.2644 },
  { name: "Port of New York and New Jersey", code: "USNYC", country: "USA", city: "New York", latitude: 40.6782, longitude: -74.0442 },
  { name: "Port of Miami", code: "USMIA", country: "USA", city: "Miami", latitude: 25.7617, longitude: -80.1918 },
  { name: "Port of Houston", code: "USHOU", country: "USA", city: "Houston", latitude: 29.7604, longitude: -95.3698 },
  { name: "Port of Seattle", code: "USSEA", country: "USA", city: "Seattle", latitude: 47.6062, longitude: -122.3321 },
  { name: "Port of Long Beach", code: "USLGB", country: "USA", city: "Long Beach", latitude: 33.7675, longitude: -118.1892 },
  { name: "Port of Portland", code: "USPOR", country: "USA", city: "Portland", latitude: 45.5152, longitude: -122.6784 },
  { name: "Port of Norfolk", code: "USNOR", country: "USA", city: "Norfolk", latitude: 36.8468, longitude: -76.2852 },
  { name: "Port of Savannah", code: "USSAV", country: "USA", city: "Savannah", latitude: 32.0835, longitude: -81.0998 },
  { name: "Port of Baltimore", code: "USBAL", country: "USA", city: "Baltimore", latitude: 39.2904, longitude: -76.6122 },
  
  // Canadian Ports
  { name: "Port of Vancouver", code: "CAVAN", country: "Canada", city: "Vancouver", latitude: 49.2827, longitude: -123.1207 },
  { name: "Port of Montreal", code: "CAMTR", country: "Canada", city: "Montreal", latitude: 45.5017, longitude: -73.5673 },
  { name: "Port of Toronto", code: "CATOR", country: "Canada", city: "Toronto", latitude: 43.6532, longitude: -79.3832 },
  
  // South American Ports
  { name: "Port of Santos", code: "BRSSZ", country: "Brazil", city: "Santos", latitude: -23.9618, longitude: -46.3322 },
  { name: "Port of Buenos Aires", code: "ARBUE", country: "Argentina", city: "Buenos Aires", latitude: -34.6118, longitude: -58.3960 },
  { name: "Port of Valparaiso", code: "CLVAL", country: "Chile", city: "Valparaiso", latitude: -33.0472, longitude: -71.6127 },
  { name: "Port of Cartagena", code: "COCTG", country: "Colombia", city: "Cartagena", latitude: 10.3997, longitude: -75.5144 },
  { name: "Port of Lima", code: "PELIM", country: "Peru", city: "Lima", latitude: -12.0464, longitude: -77.0428 },
  
  // Middle Eastern Ports
  { name: "Jebel Ali Port", code: "AEJEA", country: "UAE", city: "Dubai", latitude: 24.9777, longitude: 55.0297 },
  { name: "Port of Dubai", code: "AEDXB", country: "UAE", city: "Dubai", latitude: 25.2048, longitude: 55.2708 },
  { name: "King Abdullah Port", code: "SAKAB", country: "Saudi Arabia", city: "King Abdullah Economic City", latitude: 22.3275, longitude: 39.1754 },
  { name: "Port of Doha", code: "QADOH", country: "Qatar", city: "Doha", latitude: 25.2760, longitude: 51.5200 },
  { name: "Port of Kuwait", code: "KWKUW", country: "Kuwait", city: "Kuwait City", latitude: 29.3759, longitude: 47.9774 },
  { name: "Port of Istanbul", code: "TRIST", country: "Turkey", city: "Istanbul", latitude: 41.0082, longitude: 28.9784 },
  
  // Asian Ports
  { name: "Port of Shanghai", code: "CNSHA", country: "China", city: "Shanghai", latitude: 31.2304, longitude: 121.4737 },
  { name: "Port of Singapore", code: "SGSIN", country: "Singapore", city: "Singapore", latitude: 1.2966, longitude: 103.8558 },
  { name: "Port of Hong Kong", code: "HKHKG", country: "Hong Kong", city: "Hong Kong", latitude: 22.3193, longitude: 114.1694 },
  { name: "Port of Busan", code: "KRPUS", country: "South Korea", city: "Busan", latitude: 35.1796, longitude: 129.0756 },
  { name: "Port of Tokyo", code: "JPTYO", country: "Japan", city: "Tokyo", latitude: 35.6762, longitude: 139.6503 },
  { name: "Port of Yokohama", code: "JPYOK", country: "Japan", city: "Yokohama", latitude: 35.4437, longitude: 139.6380 },
  { name: "Port of Kaohsiung", code: "TWKHH", country: "Taiwan", city: "Kaohsiung", latitude: 22.6273, longitude: 120.3014 },
  { name: "Port Klang", code: "MYPKG", country: "Malaysia", city: "Kuala Lumpur", latitude: 3.0067, longitude: 101.3977 },
  { name: "Port of Bangkok", code: "THBKK", country: "Thailand", city: "Bangkok", latitude: 13.7563, longitude: 100.5018 },
];

export const airports: Airport[] = [
  // European Airports
  { name: "Heathrow Airport", iata: "LHR", icao: "EGLL", country: "United Kingdom", city: "London", latitude: 51.4700, longitude: -0.4543 },
  { name: "Charles de Gaulle Airport", iata: "CDG", icao: "LFPG", country: "France", city: "Paris", latitude: 49.0097, longitude: 2.5479 },
  { name: "Frankfurt am Main Airport", iata: "FRA", icao: "EDDF", country: "Germany", city: "Frankfurt", latitude: 50.0263, longitude: 8.5431 },
  { name: "Amsterdam Airport Schiphol", iata: "AMS", country: "Netherlands", city: "Amsterdam", latitude: 52.3105, longitude: 4.7683 },
  { name: "Madrid-Barajas Airport", iata: "MAD", country: "Spain", city: "Madrid", latitude: 40.4719, longitude: -3.5626 },
  { name: "Barcelona-El Prat Airport", iata: "BCN", country: "Spain", city: "Barcelona", latitude: 41.2971, longitude: 2.0785 },
  { name: "Munich Airport", iata: "MUC", country: "Germany", city: "Munich", latitude: 48.3538, longitude: 11.7861 },
  { name: "Rome Fiumicino Airport", iata: "FCO", country: "Italy", city: "Rome", latitude: 41.8003, longitude: 12.2389 },
  { name: "Gatwick Airport", iata: "LGW", country: "United Kingdom", city: "London", latitude: 51.1481, longitude: -0.1903 },
  { name: "Paris Orly Airport", iata: "ORY", country: "France", city: "Paris", latitude: 48.7233, longitude: 2.3794 },
  { name: "Düsseldorf Airport", iata: "DUS", country: "Germany", city: "Düsseldorf", latitude: 51.2895, longitude: 6.7668 },
  { name: "Vienna International Airport", iata: "VIE", country: "Austria", city: "Vienna", latitude: 48.1103, longitude: 16.5697 },
  { name: "Zurich Airport", iata: "ZUR", country: "Switzerland", city: "Zurich", latitude: 47.4647, longitude: 8.5492 },
  { name: "Copenhagen Airport", iata: "CPH", country: "Denmark", city: "Copenhagen", latitude: 55.6180, longitude: 12.6560 },
  
  // North African Airports
  { name: "Mohammed V International Airport", iata: "CMN", country: "Morocco", city: "Casablanca", latitude: 33.3675, longitude: -7.5898 },
  { name: "Rabat-Salé Airport", iata: "RBA", country: "Morocco", city: "Rabat", latitude: 34.0515, longitude: -6.7515 },
  { name: "Agadir-Al Massira Airport", iata: "AGA", country: "Morocco", city: "Agadir", latitude: 30.3250, longitude: -9.4131 },
  { name: "Tangier Ibn Battuta Airport", iata: "TNG", country: "Morocco", city: "Tangier", latitude: 35.7267, longitude: -5.9169 },
  
  // North American Airports - USA
  { name: "John F. Kennedy International Airport", iata: "JFK", icao: "KJFK", country: "USA", city: "New York", latitude: 40.6413, longitude: -73.7781 },
  { name: "Los Angeles International Airport", iata: "LAX", icao: "KLAX", country: "USA", city: "Los Angeles", latitude: 33.9425, longitude: -118.4081 },
  { name: "O'Hare International Airport", iata: "ORD", country: "USA", city: "Chicago", latitude: 41.9742, longitude: -87.9073 },
  { name: "Miami International Airport", iata: "MIA", country: "USA", city: "Miami", latitude: 25.7957, longitude: -80.2870 },
  { name: "Dallas/Fort Worth International Airport", iata: "DFW", country: "USA", city: "Dallas", latitude: 32.8968, longitude: -97.0380 },
  { name: "Seattle-Tacoma International Airport", iata: "SEA", country: "USA", city: "Seattle", latitude: 47.4502, longitude: -122.3088 },
  { name: "Denver International Airport", iata: "DEN", country: "USA", city: "Denver", latitude: 39.8561, longitude: -104.6737 },
  { name: "Ted Stevens Anchorage International Airport", iata: "ANC", country: "USA", city: "Anchorage", latitude: 61.2181, longitude: -149.9003 },
  { name: "Boston Logan International Airport", iata: "BOS", country: "USA", city: "Boston", latitude: 42.3656, longitude: -71.0096 },
  { name: "Hartsfield-Jackson Atlanta International Airport", iata: "ATL", country: "USA", city: "Atlanta", latitude: 33.6407, longitude: -84.4277 },
  { name: "Phoenix Sky Harbor International Airport", iata: "PHX", country: "USA", city: "Phoenix", latitude: 33.4343, longitude: -112.0116 },
  { name: "San Francisco International Airport", iata: "SFO", country: "USA", city: "San Francisco", latitude: 37.6213, longitude: -122.3790 },
  { name: "Las Vegas McCarran International Airport", iata: "LAS", country: "USA", city: "Las Vegas", latitude: 36.0840, longitude: -115.1537 },
  
  // Canadian Airports
  { name: "Vancouver International Airport", iata: "YVR", country: "Canada", city: "Vancouver", latitude: 49.1967, longitude: -123.1815 },
  { name: "Toronto Pearson International Airport", iata: "YYZ", country: "Canada", city: "Toronto", latitude: 43.6777, longitude: -79.6248 },
  { name: "Montreal-Pierre Elliott Trudeau International Airport", iata: "YUL", country: "Canada", city: "Montreal", latitude: 45.4706, longitude: -73.7408 },
  
  // South American Airports
  { name: "São Paulo-Guarulhos International Airport", iata: "GRU", country: "Brazil", city: "São Paulo", latitude: -23.4356, longitude: -46.4731 },
  { name: "Jorge Newbery Airfield", iata: "AEP", country: "Argentina", city: "Buenos Aires", latitude: -34.5592, longitude: -58.4156 },
  { name: "Jorge Chávez International Airport", iata: "LIM", country: "Peru", city: "Lima", latitude: -12.0219, longitude: -77.1143 },
  { name: "El Dorado International Airport", iata: "BOG", country: "Colombia", city: "Bogotá", latitude: 4.7016, longitude: -74.1469 },
  { name: "Comodoro Arturo Merino Benítez International Airport", iata: "SCL", country: "Chile", city: "Santiago", latitude: -33.3927, longitude: -70.7854 },
  
  // Middle Eastern Airports
  { name: "Dubai International Airport", iata: "DXB", country: "UAE", city: "Dubai", latitude: 25.2532, longitude: 55.3657 },
  { name: "Hamad International Airport", iata: "DOH", country: "Qatar", city: "Doha", latitude: 25.2731, longitude: 51.6086 },
  { name: "Kuwait International Airport", iata: "KWI", country: "Kuwait", city: "Kuwait City", latitude: 29.2267, longitude: 47.9689 },
  { name: "King Khalid International Airport", iata: "RUH", country: "Saudi Arabia", city: "Riyadh", latitude: 24.9576, longitude: 46.6988 },
  { name: "Ben Gurion Airport", iata: "TLV", country: "Israel", city: "Tel Aviv", latitude: 32.0114, longitude: 34.8867 },
  { name: "Istanbul Airport", iata: "IST", country: "Turkey", city: "Istanbul", latitude: 41.2619, longitude: 28.7419 },
  
  // Asian Airports
  { name: "Shanghai Pudong International Airport", iata: "PVG", country: "China", city: "Shanghai", latitude: 31.1443, longitude: 121.8083 },
  { name: "Singapore Changi Airport", iata: "SIN", country: "Singapore", city: "Singapore", latitude: 1.3644, longitude: 103.9915 },
  { name: "Hong Kong International Airport", iata: "HKG", country: "Hong Kong", city: "Hong Kong", latitude: 22.3080, longitude: 113.9185 },
  { name: "Tokyo Narita International Airport", iata: "NRT", country: "Japan", city: "Tokyo", latitude: 35.7720, longitude: 140.3929 },
  { name: "Seoul Incheon International Airport", iata: "ICN", country: "South Korea", city: "Seoul", latitude: 37.4602, longitude: 126.4407 },
  { name: "Suvarnabhumi Airport", iata: "BKK", country: "Thailand", city: "Bangkok", latitude: 13.6900, longitude: 100.7501 },
  { name: "Kuala Lumpur International Airport", iata: "KUL", country: "Malaysia", city: "Kuala Lumpur", latitude: 2.7456, longitude: 101.7072 },
  { name: "Ninoy Aquino International Airport", iata: "MNL", country: "Philippines", city: "Manila", latitude: 14.5086, longitude: 121.0194 },
  { name: "Indira Gandhi International Airport", iata: "DEL", country: "India", city: "New Delhi", latitude: 28.5562, longitude: 77.1000 },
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
  
  // South American airports
  if (searchTerm.includes('brazil') || searchTerm.includes('sao paulo') || searchTerm.includes('guarulhos')) {
    return airports.find(a => a.iata === 'GRU'); // São Paulo
  }
  if (searchTerm.includes('argentina') || searchTerm.includes('buenos aires')) {
    return airports.find(a => a.iata === 'AEP'); // Buenos Aires
  }
  if (searchTerm.includes('peru') || searchTerm.includes('lima')) {
    return airports.find(a => a.iata === 'LIM'); // Lima
  }
  if (searchTerm.includes('colombia') || searchTerm.includes('bogota')) {
    return airports.find(a => a.iata === 'BOG'); // Bogotá
  }
  if (searchTerm.includes('chile') || searchTerm.includes('santiago')) {
    return airports.find(a => a.iata === 'SCL'); // Santiago
  }
  
  // Middle Eastern airports
  if (searchTerm.includes('qatar') || searchTerm.includes('doha')) {
    return airports.find(a => a.iata === 'DOH'); // Doha
  }
  if (searchTerm.includes('kuwait')) {
    return airports.find(a => a.iata === 'KWI'); // Kuwait
  }
  if (searchTerm.includes('saudi') || searchTerm.includes('riyadh')) {
    return airports.find(a => a.iata === 'RUH'); // Riyadh
  }
  if (searchTerm.includes('israel') || searchTerm.includes('tel aviv')) {
    return airports.find(a => a.iata === 'TLV'); // Tel Aviv
  }
  if (searchTerm.includes('turkey') || searchTerm.includes('istanbul')) {
    return airports.find(a => a.iata === 'IST'); // Istanbul
  }
  
  // More Asian airports
  if (searchTerm.includes('japan') || searchTerm.includes('tokyo') || searchTerm.includes('narita')) {
    return airports.find(a => a.iata === 'NRT'); // Tokyo Narita
  }
  if (searchTerm.includes('korea') || searchTerm.includes('seoul') || searchTerm.includes('incheon')) {
    return airports.find(a => a.iata === 'ICN'); // Seoul Incheon
  }
  if (searchTerm.includes('thailand') || searchTerm.includes('bangkok')) {
    return airports.find(a => a.iata === 'BKK'); // Bangkok
  }
  if (searchTerm.includes('malaysia') || searchTerm.includes('kuala lumpur')) {
    return airports.find(a => a.iata === 'KUL'); // Kuala Lumpur
  }
  if (searchTerm.includes('philippines') || searchTerm.includes('manila')) {
    return airports.find(a => a.iata === 'MNL'); // Manila
  }
  if (searchTerm.includes('india') || searchTerm.includes('delhi') || searchTerm.includes('new delhi')) {
    return airports.find(a => a.iata === 'DEL'); // New Delhi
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