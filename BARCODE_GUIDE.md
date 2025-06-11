# FreightMind Barcode & QR Code System Guide

## How to Add Barcodes/QR Codes for New Inventory Items

### Method 1: Automatic Generation (Recommended)
When adding a new inventory item through the warehouse management interface:

1. **Access Warehouse Management**
   - Login with admin credentials: username `admin`, password `admin123`
   - Navigate to Warehouse Management section
   - Click "Add Item" button

2. **Fill Item Details**
   - Enter basic information (name, description, category, stock levels)
   - In the "Barcode & QR Code" section, click **"Generate"** button
   - System automatically creates unique codes:
     - Barcode format: `BC` + timestamp + random number (e.g., `BC7815642341`)
     - QR Code format: `QR` + timestamp + random number (e.g., `QR7815642341`)

3. **Generated Codes Preview**
   - Both codes appear in blue preview box
   - Codes are guaranteed unique across the system
   - Ready for printing/labeling

### Method 2: Manual Entry
If you have existing barcodes/QR codes:

1. **Manual Input**
   - Type barcode directly in the "Barcode" field
   - Type QR code in the "QR Code" field
   - System accepts any format you provide

### Method 3: Scan Existing Codes
For items that already have physical codes:

1. **Camera Scanning**
   - Click the "Scan" button (QR icon)
   - Allow camera access
   - Point camera at existing barcode/QR code
   - System captures and populates the form automatically

## Current Inventory with Barcodes

The system already contains sample items with working barcodes:

| Item | Barcode | QR Code | Category |
|------|---------|---------|----------|
| Coffee Maker | BC000006 | QR000006 | Appliances |
| Desk Chair | BC000004 | QR000004 | Furniture |
| Laptop | BC000003 | QR000003 | Electronics |
| Smartphone | BC000002 | QR000002 | Electronics |
| T-shirt | BC000005 | QR000005 | Clothing |

## How Scanning Works

### Lookup Process:
1. **Scan any barcode/QR code** using the scanner
2. **System searches** inventory database for matching codes
3. **If found**: Displays complete item information
4. **If not found**: Offers to add as new item

### Supported Formats:
- Traditional 1D barcodes (Code 128, Code 39, etc.)
- QR codes (2D matrix codes)
- Custom FreightMind format (BC/QR prefix + numbers)
- External barcode formats

## Database Storage

Each inventory item stores:
- `barcode`: Primary barcode identifier
- `qrCode`: Secondary QR code identifier  
- `sku`: Stock Keeping Unit (auto-generated)
- Full item details linked to codes

## API Integration

### Creating Items with Codes:
```bash
POST /api/inventory
{
  "name": "New Product",
  "category": "Electronics", 
  "currentStock": 50,
  "warehouse": "Main Warehouse"
  // barcode/qrCode auto-generated if not provided
}
```

### Looking Up by Barcode:
```bash
POST /api/barcode-lookup
{
  "barcode": "BC000006"
}
```

## Physical Implementation

1. **Generate codes** in FreightMind
2. **Print labels** with both barcode and QR code
3. **Attach to physical items**
4. **Scan for instant lookup** during warehouse operations

This system enables complete traceability from digital inventory to physical items.