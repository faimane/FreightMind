/**
 * Generate a unique tracking number for shipments
 */
export function generateTrackingNumber(): string {
  const prefix = "SH-";
  // Generate a random 4-digit number
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${randomNum}`;
}

/**
 * Calculate the volume of an item based on dimensions
 * @param dimensions String in format "length,width,height"
 * @returns Volume in cubic meters, or null if dimensions are invalid
 */
export function calculateVolume(dimensions: string | null): number | null {
  if (!dimensions) return null;
  
  const dims = dimensions.split(',').map(Number);
  if (dims.length !== 3 || dims.some(isNaN)) return null;
  
  const [length, width, height] = dims;
  // Convert from cm to m and calculate volume
  return (length / 100) * (width / 100) * (height / 100);
}

/**
 * Calculate estimated delivery date based on shipment type and distance
 * @param origin Origin location
 * @param destination Destination location
 * @param shipmentType Type of shipment (standard, express, priority)
 * @returns Estimated delivery date
 */
export function calculateEstimatedDelivery(
  origin: string,
  destination: string,
  shipmentType: string
): Date {
  // In a real application, this would use a distance calculation service
  // Calculate delivery times based on shipment type and distance
  const today = new Date();
  let daysToAdd = 7; // Default for standard shipping
  
  switch (shipmentType) {
    case 'express':
      daysToAdd = 3;
      break;
    case 'priority':
      daysToAdd = 1;
      break;
    default:
      daysToAdd = 7;
  }
  
  const deliveryDate = new Date(today);
  deliveryDate.setDate(today.getDate() + daysToAdd);
  
  return deliveryDate;
}

/**
 * Validate a tracking number format
 * @param trackingNumber Tracking number to validate
 * @returns Boolean indicating if tracking number is valid
 */
export function isValidTrackingNumber(trackingNumber: string): boolean {
  return /^SH-\d{4}$/.test(trackingNumber);
}

/**
 * Generate a random status for testing
 * @returns Random shipment status
 */
export function getRandomStatus(): string {
  const statuses = ['pending', 'in_transit', 'delivered', 'delayed', 'cancelled'];
  const randomIndex = Math.floor(Math.random() * statuses.length);
  return statuses[randomIndex];
}

/**
 * Format dimensions string for display
 * @param dimensions Dimensions string in format "length,width,height"
 * @returns Formatted dimensions string, e.g. "10 × 20 × 30 cm"
 */
export function formatDimensions(dimensions: string | null): string {
  if (!dimensions) return "Not specified";
  
  const dims = dimensions.split(',').map(Number);
  if (dims.length !== 3 || dims.some(isNaN)) return "Invalid dimensions";
  
  return dims.join(' × ') + ' cm';
}

/**
 * Calculate shipping cost based on weight, dimensions and shipping type
 * @param weight Weight in kg
 * @param dimensions Dimensions string in format "length,width,height"
 * @param shipmentType Type of shipment (standard, express, priority)
 * @returns Calculated shipping cost
 */
export function calculateShippingCost(
  weight: number = 0,
  dimensions: string | null,
  shipmentType: string
): number {
  // Base rate depending on shipment type
  let baseRate = 10; // standard
  if (shipmentType === 'express') baseRate = 25;
  if (shipmentType === 'priority') baseRate = 50;
  
  // Weight component - $2 per kg
  const weightCost = weight * 2;
  
  // Volume component - $10 per cubic meter
  const volume = calculateVolume(dimensions) || 0;
  const volumeCost = volume * 10;
  
  return baseRate + weightCost + volumeCost;
}

/**
 * Generate a random location for testing
 * @returns Random city and state
 */
export function getRandomLocation(): string {
  const cities = [
    "New York, NY",
    "Los Angeles, CA",
    "Chicago, IL",
    "Houston, TX",
    "Phoenix, AZ",
    "Philadelphia, PA",
    "San Antonio, TX",
    "San Diego, CA",
    "Dallas, TX",
    "San Jose, CA"
  ];
  
  const randomIndex = Math.floor(Math.random() * cities.length);
  return cities[randomIndex];
}

/**
 * Validate user permissions based on role and resource
 * @param userRole User's role (admin, warehouse_staff, driver, user)
 * @param action Action to perform (read, create, update, delete)
 * @param resource Resource to access (shipments, warehouses, inventory, etc.)
 * @returns Boolean indicating if user has permission
 */
export function hasPermission(
  userRole: string,
  action: 'read' | 'create' | 'update' | 'delete',
  resource: string
): boolean {
  // Admin has all permissions
  if (userRole === 'admin') return true;
  
  // Define permissions matrix
  const permissions: Record<string, Record<string, string[]>> = {
    'warehouse_staff': {
      'read': ['shipments', 'warehouses', 'inventory', 'users'],
      'create': ['shipments', 'inventory'],
      'update': ['shipments', 'inventory'],
      'delete': []
    },
    'driver': {
      'read': ['shipments'],
      'create': [],
      'update': ['shipments'],
      'delete': []
    },
    'user': {
      'read': ['shipments'],
      'create': ['shipments'],
      'update': [],
      'delete': []
    }
  };
  
  // Check if user role exists in permissions
  if (!permissions[userRole]) return false;
  
  // Check if action exists for user role
  if (!permissions[userRole][action]) return false;
  
  // Check if resource is allowed for this action and role
  return permissions[userRole][action].includes(resource);
}
