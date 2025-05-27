/**
 * Formatting utilities for FreightMind document generation
 */

/**
 * Format date for documents
 */
export function formatDate(date: Date | string, locale = 'en-US'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (!dateObj || isNaN(dateObj.getTime())) {
    return 'N/A';
  }
  
  return dateObj.toLocaleDateString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

/**
 * Format currency values
 */
export function formatCurrency(amount: number, currency = 'USD', locale = 'en-US'): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency
    }).format(amount);
  } catch (error) {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/**
 * Format weight with proper units
 */
export function formatWeight(weight: number, unit = 'kg'): string {
  return `${weight.toFixed(2)} ${unit}`;
}

/**
 * Format dimensions
 */
export function formatDimensions(dimensions: string | undefined): string {
  return dimensions || 'N/A';
}

/**
 * Generate unique document ID
 */
export function generateDocumentId(type: string, shipmentId: number): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  const typePrefix = type.toUpperCase().substr(0, 3);
  
  return `${typePrefix}-${shipmentId}-${timestamp}-${random}`.toUpperCase();
}

/**
 * Format address for documents
 */
export function formatAddress(address: string): string {
  return address.replace(/,/g, '\n');
}

/**
 * Format phone number
 */
export function formatPhoneNumber(phone: string): string {
  // Basic phone formatting - can be enhanced for international numbers
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.substr(0, 3)}) ${cleaned.substr(3, 3)}-${cleaned.substr(6, 4)}`;
  }
  return phone;
}

/**
 * Capitalize first letter of each word
 */
export function titleCase(str: string): string {
  return str.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
}

/**
 * Format tracking number with proper spacing
 */
export function formatTrackingNumber(trackingNumber: string): string {
  // Add spacing to make tracking numbers more readable
  return trackingNumber.replace(/(.{4})/g, '$1 ').trim();
}