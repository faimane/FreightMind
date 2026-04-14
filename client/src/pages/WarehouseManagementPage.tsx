import React, { useState, useRef } from 'react';
import { downloadFile } from '@/lib/mobileDownload';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { MetricBlock } from '@/components/ui/metric-block';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ResponsiveGrid, ResponsiveFlex, StatsGrid, CardGrid, ScrollableContainer } from '@/components/ui/responsive-grid';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import * as ExcelJS from 'exceljs';
import { 
  Package, 
  Warehouse, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  AlertTriangle, 
  CheckCircle, 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  MapPin, 
  RefreshCw, 
  Download, 
  Upload, 
  Eye, 
  Filter,
  Grid,
  List,
  FileText,
  ShoppingCart,
  Box,
  Building,
  Navigation,
  Zap,
  Target,
  Activity
} from 'lucide-react';

interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  description?: string;
  category: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  reorderPoint: number;
  reorderQuantity: number;
  unitPrice: number;
  totalValue: number;
  location: {
    warehouse: string;
    zone: string;
    aisle: string;
    shelf: string;
    bin: string;
  };
  barcode?: string;
  qrCode?: string;
  supplier?: string;
  lastRestocked: string;
  expirationDate?: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'discontinued';
  dimensions?: {
    length: number;
    width: number;
    height: number;
    weight: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface Warehouse {
  id: number;
  name: string;
  location: string;
  totalCapacity: number;
  usedCapacity: number;
  zones: WarehouseZone[];
  manager?: string;
  contact?: string;
  status: 'active' | 'inactive' | 'maintenance';
}

interface WarehouseZone {
  id: number;
  name: string;
  type: 'receiving' | 'storage' | 'picking' | 'shipping' | 'returns';
  capacity: number;
  currentLoad: number;
  aisles: number;
  shelves: number;
  bins: number;
  temperature?: number;
  humidity?: number;
}

interface StockMovement {
  id: number;
  itemId: number;
  type: 'in' | 'out' | 'transfer' | 'adjustment';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  performedBy: string;
  timestamp: string;
  batchNumber?: string;
  documentNumber?: string;
}

interface ReorderAlert {
  id: number;
  itemId: number;
  itemName: string;
  currentStock: number;
  reorderPoint: number;
  suggestedQuantity: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedDepletion: string;
  supplier?: string;
  createdAt: string;
}

interface SpaceOptimization {
  warehouseId: number;
  totalItems: number;
  utilizationRate: number;
  recommendations: {
    type: 'relocate' | 'consolidate' | 'expand' | 'reorganize';
    description: string;
    impact: string;
    priority: number;
  }[];
  inefficiencies: {
    zone: string;
    issue: string;
    severity: 'low' | 'medium' | 'high';
  }[];
}

export default function WarehouseManagementPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState('inventory');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWarehouse, setSelectedWarehouse] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddWarehouse, setShowAddWarehouse] = useState(false);
  const [showStockAdjustment, setShowStockAdjustment] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [importResults, setImportResults] = useState<{
    inserted: number;
    updated: number;
    failed: number;
    errors: string[];
  } | null>(null);
  
  const [newWarehouse, setNewWarehouse] = useState({
    name: '',
    location: '',
    capacity: '',
    manager: '',
    contact: '',
    description: ''
  });

  const [newItem, setNewItem] = useState({
    sku: '',
    name: '',
    description: '',
    category: '',
    currentStock: 0,
    minimumStock: 0,
    maximumStock: 0,
    reorderPoint: 0,
    reorderQuantity: 0,
    unitPrice: 0,
    warehouse: '',
    zone: '',
    aisle: '',
    shelf: '',
    bin: '',
    barcode: '',
    qrCode: '',
    supplier: '',
    expirationDate: '',
    dimensions: {
      length: 0,
      width: 0,
      height: 0,
      weight: 0
    }
  });

  const [stockAdjustment, setStockAdjustment] = useState({
    itemId: 0,
    type: 'adjustment' as 'in' | 'out' | 'adjustment',
    quantity: 0,
    reason: '',
    batchNumber: '',
    documentNumber: ''
  });

  // Fetch inventory data
  const { data: inventoryData, isLoading: inventoryLoading } = useQuery({
    queryKey: ['/api/inventory'],
    queryFn: async () => {
      const response = await fetch('/api/inventory', { credentials: 'include' });
      if (!response.ok) {
        // Return mock data for development
        return {
          items: [
            {
              id: 1,
              sku: 'WH-AUTO-001',
              name: 'Automotive Parts',
              description: 'Engine components, transmission parts, and drive train assemblies for cross-border automotive shipments',
              category: 'Automotive',
              currentStock: 450,
              minimumStock: 100,
              maximumStock: 1000,
              reorderPoint: 150,
              reorderQuantity: 300,
              unitPrice: 285.00,
              totalValue: 128250.00,
              location: { warehouse: 'Hamburg Hub', zone: 'A', aisle: '1', shelf: '2', bin: 'A04' },
              barcode: 'WH-AUTO-001-001',
              supplier: 'Euro Parts GmbH',
              lastRestocked: '2025-06-15T08:00:00Z',
              status: 'in_stock' as const,
              dimensions: { length: 60, width: 40, height: 35, weight: 18.5 },
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-06-15T08:00:00Z'
            },
            {
              id: 2,
              sku: 'WH-PHARM-002',
              name: 'Pharmaceutical Supplies',
              description: 'Temperature-controlled pharmaceutical supplies — stored in Zone B cold chain facility (2°C–8°C)',
              category: 'Pharmaceutical',
              currentStock: 120,
              minimumStock: 50,
              maximumStock: 400,
              reorderPoint: 80,
              reorderQuantity: 150,
              unitPrice: 890.00,
              totalValue: 106800.00,
              location: { warehouse: 'Frankfurt Cold Store', zone: 'B', aisle: '2', shelf: '1', bin: 'B01' },
              barcode: 'WH-PHARM-002-001',
              supplier: 'MedPack Logistics DE',
              lastRestocked: '2025-06-10T07:00:00Z',
              status: 'in_stock' as const,
              dimensions: { length: 45, width: 35, height: 30, weight: 4.5 },
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-06-10T07:00:00Z'
            },
            {
              id: 3,
              sku: 'WH-ELEC-003',
              name: 'Electronic Components',
              description: 'Semiconductors, PCBs, and precision electronic modules for air freight consignments',
              category: 'Electronics',
              currentStock: 800,
              minimumStock: 150,
              maximumStock: 1500,
              reorderPoint: 200,
              reorderQuantity: 400,
              unitPrice: 145.00,
              totalValue: 116000.00,
              location: { warehouse: 'Dubai Logistics Center', zone: 'C', aisle: '1', shelf: '4', bin: 'C02' },
              barcode: 'WH-ELEC-003-001',
              supplier: 'Gulf Electronics Trading LLC',
              lastRestocked: '2025-06-25T14:00:00Z',
              status: 'in_stock' as const,
              dimensions: { length: 30, width: 20, height: 15, weight: 1.8 },
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-06-25T14:00:00Z'
            },
            {
              id: 4,
              sku: 'WH-IND-004',
              name: 'Industrial Machinery Parts',
              description: 'Heavy-duty industrial machinery components, gearboxes, and precision-engineered parts',
              category: 'Industrial',
              currentStock: 35,
              minimumStock: 10,
              maximumStock: 100,
              reorderPoint: 15,
              reorderQuantity: 30,
              unitPrice: 2400.00,
              totalValue: 84000.00,
              location: { warehouse: 'Rotterdam Depot', zone: 'A', aisle: '3', shelf: '1', bin: 'A12' },
              barcode: 'WH-IND-004-001',
              supplier: 'EuroMach Industries NL',
              lastRestocked: '2025-06-20T10:30:00Z',
              status: 'low_stock' as const,
              dimensions: { length: 120, width: 80, height: 60, weight: 95.0 },
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-06-20T10:30:00Z'
            },
            {
              id: 5,
              sku: 'WH-TEXT-005',
              name: 'Textile Goods',
              description: 'Bulk textile goods including fabrics, garments, and finished apparel for export',
              category: 'Textiles',
              currentStock: 1200,
              minimumStock: 300,
              maximumStock: 3000,
              reorderPoint: 400,
              reorderQuantity: 800,
              unitPrice: 28.00,
              totalValue: 33600.00,
              location: { warehouse: 'Casablanca Port Depot', zone: 'D', aisle: '4', shelf: '2', bin: 'D08' },
              barcode: 'WH-TEXT-005-001',
              supplier: 'Atlas Textile Supply MA',
              lastRestocked: '2025-06-18T09:00:00Z',
              status: 'in_stock' as const,
              dimensions: { length: 50, width: 40, height: 30, weight: 8.0 },
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-06-18T09:00:00Z'
            },
            {
              id: 6,
              sku: 'WH-PACK-006',
              name: 'Food Grade Packaging',
              description: 'Food-safe packaging materials — sealed containers, liners, and wrapping for food freight',
              category: 'Packaging',
              currentStock: 3000,
              minimumStock: 500,
              maximumStock: 6000,
              reorderPoint: 700,
              reorderQuantity: 1500,
              unitPrice: 8.00,
              totalValue: 24000.00,
              location: { warehouse: 'Lagos Port Services', zone: 'E', aisle: '1', shelf: '3', bin: 'E05' },
              barcode: 'WH-PACK-006-001',
              supplier: 'West Africa Pack Ltd',
              lastRestocked: '2025-06-22T11:30:00Z',
              status: 'in_stock' as const,
              dimensions: { length: 40, width: 30, height: 20, weight: 1.2 },
              createdAt: '2025-01-01T00:00:00Z',
              updatedAt: '2025-06-22T11:30:00Z'
            }
          ] as InventoryItem[]
        };
      }
      return response.json();
    },
  });

  // Fetch warehouses data
  const { data: warehousesData } = useQuery({
    queryKey: ['/api/warehouses'],
    queryFn: async () => {
      const response = await fetch('/api/warehouses', { credentials: 'include' });
      if (!response.ok) {
        return {
          warehouses: [
            {
              id: 1,
              name: 'Main Warehouse',
              location: 'Berlin, Germany',
              totalCapacity: 10000,
              usedCapacity: 7500,
              zones: [
                {
                  id: 1,
                  name: 'Zone A - Storage',
                  type: 'storage' as const,
                  capacity: 3000,
                  currentLoad: 2200,
                  aisles: 10,
                  shelves: 80,
                  bins: 320,
                  temperature: 20,
                  humidity: 45
                },
                {
                  id: 2,
                  name: 'Zone B - Receiving',
                  type: 'receiving' as const,
                  capacity: 2000,
                  currentLoad: 1500,
                  aisles: 5,
                  shelves: 30,
                  bins: 120,
                  temperature: 18,
                  humidity: 50
                }
              ],
              manager: 'Hans Mueller',
              contact: '+49 30 12345678',
              status: 'active' as const
            }
          ] as Warehouse[]
        };
      }
      return response.json();
    },
  });

  // Fetch reorder alerts
  const { data: reorderAlerts } = useQuery({
    queryKey: ['/api/inventory/reorder-alerts'],
    queryFn: async () => {
      const response = await fetch('/api/inventory/reorder-alerts', { credentials: 'include' });
      if (!response.ok) {
        return {
          alerts: [
            {
              id: 1,
              itemId: 2,
              itemName: 'Shipping Labels',
              currentStock: 150,
              reorderPoint: 200,
              suggestedQuantity: 500,
              priority: 'high' as const,
              estimatedDepletion: '2024-01-25',
              supplier: 'LabelMaster Inc.',
              createdAt: '2024-01-20T09:00:00Z'
            },
            {
              id: 2,
              itemId: 3,
              itemName: 'Bubble Wrap Rolls',
              currentStock: 0,
              reorderPoint: 30,
              suggestedQuantity: 50,
              priority: 'critical' as const,
              estimatedDepletion: '2024-01-21',
              supplier: 'ProtectPack Solutions',
              createdAt: '2024-01-20T09:00:00Z'
            }
          ] as ReorderAlert[]
        };
      }
      return response.json();
    },
  });

  // Fetch space optimization data
  const { data: spaceOptimization } = useQuery({
    queryKey: ['/api/warehouse/optimization'],
    queryFn: async () => {
      const response = await fetch('/api/warehouse/optimization', { credentials: 'include' });
      if (!response.ok) {
        return {
          warehouseId: 1,
          totalItems: 2650,
          utilizationRate: 75,
          recommendations: [
            {
              type: 'consolidate' as const,
              description: 'Consolidate slow-moving items in Zone C to free up premium space',
              impact: 'Increase space efficiency by 15%',
              priority: 1
            },
            {
              type: 'relocate' as const,
              description: 'Move frequently picked items closer to shipping zone',
              impact: 'Reduce picking time by 20%',
              priority: 2
            }
          ],
          inefficiencies: [
            {
              zone: 'Zone A',
              issue: 'Items stored too high causing picker safety concerns',
              severity: 'medium' as const
            }
          ]
        } as SpaceOptimization;
      }
      return response.json();
    },
  });

  // Handle Excel file import
  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!['xlsx', 'xls', 'csv'].includes(fileExtension || '')) {
      toast({
        title: 'Invalid File Type',
        description: 'Please upload a .xlsx, .xls, or .csv file',
        variant: 'destructive',
      });
      return;
    }

    try {
      const data = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(data);
      const worksheet = workbook.worksheets[0];
      
      // Convert ExcelJS worksheet to JSON format
      const jsonData: any[] = [];
      const headers: string[] = [];
      
      // Get headers from first row
      const firstRow = worksheet.getRow(1);
      firstRow.eachCell((cell, colNumber) => {
        headers[colNumber - 1] = cell.text;
      });
      
      // Process data rows
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Skip header row
        
        const rowData: any = {};
        row.eachCell((cell, colNumber) => {
          const headerName = headers[colNumber - 1];
          if (headerName) {
            rowData[headerName] = cell.value;
          }
        });
        
        if (Object.keys(rowData).length > 0) {
          jsonData.push(rowData);
        }
      });

      await importMutation.mutateAsync(jsonData);
    } catch (error) {
      toast({
        title: 'Import Failed',
        description: 'Failed to process the file. Please check the format.',
        variant: 'destructive',
      });
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Download template function
  const downloadTemplate = () => {
    const templateData = [
      {
        Name: 'Cardboard Boxes Medium',
        SKU: 'BOX-MED-001',
        Description: 'Medium size cardboard shipping boxes',
        Category: 'Packaging',
        CurrentStock: 250,
        MinimumStock: 50,
        MaximumStock: 500,
        ReorderPoint: 75,
        ReorderQuantity: 200,
        UnitPrice: 2.50,
        TotalValue: 625.00,
        Warehouse: 'Main',
        Zone: 'A',
        Aisle: '1',
        Shelf: '1',
        Bin: 'A1',
        Barcode: '123456789001',
        QRCode: '',
        Supplier: 'BoxCorp Industries'
      },
      {
        Name: 'Shipping Labels',
        SKU: 'LBL-STD-002',
        Description: 'Standard adhesive shipping labels',
        Category: 'Labels',
        CurrentStock: 150,
        MinimumStock: 100,
        MaximumStock: 1000,
        ReorderPoint: 200,
        ReorderQuantity: 500,
        UnitPrice: 0.15,
        TotalValue: 22.50,
        Warehouse: 'Main',
        Zone: 'A',
        Aisle: '1',
        Shelf: '2',
        Bin: 'A2',
        Barcode: '123456789002',
        QRCode: '',
        Supplier: 'LabelMaster Inc.'
      }
    ];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(t('warehouse.inventoryTemplate'));
    
    // Add headers
    const headers = Object.keys(templateData[0]);
    worksheet.addRow(headers);
    
    // Add data rows
    templateData.forEach(row => {
      worksheet.addRow(Object.values(row));
    });
    
    // Download the file
    workbook.xlsx.writeBuffer().then(async (buffer) => {
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      await downloadFile(blob, 'warehouse-inventory-template.xlsx');
    });
    
    toast({
      title: t('warehouse.templateDownloaded'),
      description: t('warehouse.templateDownloadedDesc'),
    });
  };

  // Excel import mutation
  const importMutation = useMutation({
    mutationFn: async (excelData: any[]) => {
      const response = await apiRequest('/api/warehouses/import', 'POST', { data: excelData });
      return response;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      setImportResults(data);
      setShowImportDialog(true);
      toast({
        title: 'Import Complete',
        description: `Successfully processed ${data.inserted + data.updated} items`,
      });
    },
    onError: () => {
      toast({
        title: 'Import Failed',
        description: 'Failed to import items. Please check your file format.',
        variant: 'destructive',
      });
    },
  });

  // Add new item mutation
  const addItemMutation = useMutation({
    mutationFn: async (itemData: typeof newItem) => {
      const response = await apiRequest('/api/inventory', 'POST', itemData);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      setShowAddItem(false);
      setNewItem({
        sku: '',
        name: '',
        description: '',
        category: '',
        currentStock: 0,
        minimumStock: 0,
        maximumStock: 0,
        reorderPoint: 0,
        reorderQuantity: 0,
        unitPrice: 0,
        warehouse: '',
        zone: '',
        aisle: '',
        shelf: '',
        bin: '',
        barcode: '',
        qrCode: '',
        supplier: '',
        expirationDate: '',
        dimensions: {
          length: 0,
          width: 0,
          height: 0,
          weight: 0
        }
      });
      toast({
        title: 'Success',
        description: 'Item added successfully',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to add item',
        variant: 'destructive',
      });
    },
  });

  // Stock adjustment mutation
  const stockAdjustmentMutation = useMutation({
    mutationFn: async (adjustmentData: typeof stockAdjustment) => {
      const response = await apiRequest('POST', '/api/inventory/stock-movement', adjustmentData);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory'] });
      setShowStockAdjustment(false);
      setStockAdjustment({
        itemId: 0,
        type: 'adjustment',
        quantity: 0,
        reason: '',
        batchNumber: '',
        documentNumber: ''
      });
      toast({
        title: 'Success',
        description: 'Stock adjusted successfully',
      });
    },
  });

  // Auto-reorder mutation
  const autoReorderMutation = useMutation({
    mutationFn: async (alertId: number) => {
      const response = await apiRequest('POST', `/api/inventory/auto-reorder/${alertId}`);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/inventory/reorder-alerts'] });
      toast({
        title: 'Success',
        description: 'Reorder initiated successfully',
      });
    },
  });

  // Add warehouse mutation
  const addWarehouseMutation = useMutation({
    mutationFn: async (warehouseData: typeof newWarehouse) => {
      const response = await apiRequest('/api/warehouses', 'POST', warehouseData);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/warehouses'] });
      setShowAddWarehouse(false);
      setNewWarehouse({
        name: '',
        location: '',
        capacity: '',
        manager: '',
        contact: '',
        description: ''
      });
      toast({
        title: 'Success',
        description: 'Warehouse created successfully',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to create warehouse',
        variant: 'destructive',
      });
    },
  });

  // Filter inventory items
  const filteredItems = inventoryData?.items?.filter((item: InventoryItem) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesWarehouse = selectedWarehouse === 'all' || item.location?.warehouse === selectedWarehouse;
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesStock = stockFilter === 'all' || item.status === stockFilter;
    
    return matchesSearch && matchesWarehouse && matchesCategory && matchesStock;
  }) || [];

  // Get unique categories and warehouses for filters
  const categories: string[] = Array.from(new Set(inventoryData?.items?.map((item: InventoryItem) => item.category) || []));
  const warehouses: string[] = warehousesData?.warehouses?.map((w: Warehouse) => w.name) || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in_stock':
        return <Badge className="bg-green-100 text-green-800">{t('warehouses.status.inStock')}</Badge>;
      case 'low_stock':
        return <Badge className="bg-yellow-100 text-yellow-800">{t('warehouses.status.lowStock')}</Badge>;
      case 'out_of_stock':
        return <Badge className="bg-red-100 text-red-800">{t('warehouses.status.outOfStock')}</Badge>;
      case 'discontinued':
        return <Badge className="bg-gray-100 text-gray-800">{t('warehouses.status.discontinued')}</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
        return <Badge className="bg-red-500 text-white">Critical</Badge>;
      case 'high':
        return <Badge className="bg-orange-500 text-white">High</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-500 text-white">Medium</Badge>;
      case 'low':
        return <Badge className="bg-green-500 text-white">Low</Badge>;
      default:
        return <Badge>{priority}</Badge>;
    }
  };

  if (inventoryLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 lg:space-y-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 truncate">
            {t('warehouse.title')}
          </h1>
          <p className="text-sm lg:text-base text-gray-600 mt-1">
            {t('warehouse.subtitle')}
          </p>
          <div className="flex flex-wrap items-center gap-2 lg:gap-4 mt-2">
            <div className="flex items-center gap-2 text-xs lg:text-sm text-gray-500">
              <Package className="w-3 h-3 lg:w-4 lg:h-4" />
              <span>{inventoryData?.items?.length || 0} {t('warehouse.totalItems').toLowerCase()}</span>
            </div>
            <div className="flex items-center gap-2 text-xs lg:text-sm text-gray-500">
              <AlertTriangle className="w-3 h-3 lg:w-4 lg:h-4" />
              <span>{reorderAlerts?.alerts?.length || 0} {t('warehouse.alerts').toLowerCase()}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={downloadTemplate}
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">{t('warehouse.downloadTemplate')}</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2"
            disabled={importMutation.isPending}
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">
              {importMutation.isPending ? t('warehouse.adding') : t('warehouse.importData')}
            </span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileImport}
            className="hidden"
          />
          <Button
            onClick={() => setShowAddWarehouse(true)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Building className="w-4 h-4" />
            <span className="hidden sm:inline">{t('warehouse.addWarehouse')}</span>
          </Button>
          <Button
            onClick={() => setShowAddItem(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{t('warehouse.addItem')}</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">{t('warehouse.totalItems')}</p>
                <p className="text-2xl lg:text-3xl tracking-wide font-light text-gray-900 dark:text-white">
                  {inventoryData?.items?.length || 0}
                </p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>+5.2% {t('warehouse.fromLastMonth')}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">{t('warehouse.lowStockItems')}</p>
                <p className="text-2xl lg:text-3xl tracking-wide font-light text-orange-600">
                  {inventoryData?.items?.filter((item: InventoryItem) => item.status === 'low_stock').length || 0}
                </p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-orange-600">
                <AlertTriangle className="w-4 h-4 mr-1" />
                <span>{t('warehouse.requiresAttention')}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">{t('warehouse.warehouseUtilization')}</p>
                <p className="text-2xl lg:text-3xl tracking-wide font-light text-green-600">
                  {spaceOptimization?.utilizationRate || 0}%
                </p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <Warehouse className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="mt-4">
              <Progress value={spaceOptimization?.utilizationRate || 0} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm tracking-wide font-light uppercase text-gray-500 dark:text-gray-300">{t('warehouse.totalValue')}</p>
                <p className="text-2xl lg:text-3xl tracking-wide font-light text-purple-600">
                  ${(inventoryData?.items?.reduce((sum: number, item: InventoryItem) => sum + (Number(item.totalValue) || 0), 0) || 0).toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <BarChart3 className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-green-600">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>+12.3% {t('warehouse.fromLastMonth')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {[
            { id: 'inventory', name: t('warehouse.inventory'), icon: Package },
            { id: 'reorder', name: t('warehouse.alerts'), icon: AlertTriangle },
            { id: 'optimization', name: t('warehouse.optimization'), icon: Target },
            { id: 'movements', name: t('warehouse.stockMovements'), icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-4 lg:space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4 lg:p-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder={t('common.search') + '...'}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 text-sm lg:text-base"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={selectedWarehouse}
                    onChange={(e) => setSelectedWarehouse(e.target.value)}
                    className="w-full sm:w-[160px] px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
                  >
                    <option value="all">{t('warehouse.warehouses')}</option>
                    {warehouses.map((warehouse: string) => (
                      <option key={warehouse} value={warehouse}>{warehouse}</option>
                    ))}
                  </select>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full sm:w-[160px] px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
                  >
                    <option value="all">{t('warehouse.category')}</option>
                    {categories.map((category: string) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  <select
                    value={stockFilter}
                    onChange={(e) => setStockFilter(e.target.value)}
                    className="w-full sm:w-[160px] px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
                  >
                    <option value="all">{t('warehouse.stock')}</option>
                    <option value="in_stock">{t('warehouse.stockIn')}</option>
                    <option value="low_stock">{t('warehouse.lowStockItems')}</option>
                    <option value="out_of_stock">{t('warehouse.stockOut')}</option>
                  </select>
                  <div className="flex border border-gray-300 rounded-md">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                      className="rounded-r-none px-2 lg:px-3"
                      title={t('common.grid')}
                    >
                      <Grid className="w-3 h-3 lg:w-4 lg:h-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'table' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setViewMode('table')}
                      className="rounded-l-none px-2 lg:px-3"
                      title={t('common.table')}
                    >
                      <List className="w-3 h-3 lg:w-4 lg:h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Inventory Items */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
              {filteredItems.map((item: InventoryItem) => (
                <Card key={item.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-4 lg:p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1 text-sm lg:text-base">
                          {item.name}
                        </h3>
                        <p className="text-xs lg:text-sm text-gray-700 dark:text-gray-300">SKU: {item.sku}</p>
                      </div>
                      {getStatusBadge(item.status)}
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-xs lg:text-sm">
                        <span className="text-gray-800 dark:text-gray-200">{t('warehouse.stock')}:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{item.currentStock}</span>
                      </div>
                      <div className="flex justify-between text-xs lg:text-sm">
                        <span className="text-gray-800 dark:text-gray-200">{t('warehouse.location')}:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {item.location ? `${item.location.zone}-${item.location.aisle}-${item.location.shelf}` : t('warehouse.notAssigned')}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs lg:text-sm">
                        <span className="text-gray-800 dark:text-gray-200">{t('warehouse.value')}:</span>
                        <span className="font-medium text-gray-900 dark:text-white">${(item.totalValue || 0).toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <Progress 
                      value={(item.currentStock / item.maximumStock) * 100} 
                      className="h-2 mb-3" 
                    />
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => setSelectedItem(item)}
                        className="flex-1"
                      >
                        <Eye className="w-3 h-3 lg:w-4 lg:h-4 mr-1" />
                        <span className="text-xs lg:text-sm">View</span>
                      </Button>
                      <Button 
                        size="sm" 
                        onClick={() => {
                          setStockAdjustment({ ...stockAdjustment, itemId: item.id });
                          setShowStockAdjustment(true);
                        }}
                        className="flex-1"
                      >
                        <Edit className="w-3 h-3 lg:w-4 lg:h-4 mr-1" />
                        <span className="text-xs lg:text-sm">{t('common.adjust')}</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Item
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Stock
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Location
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Value
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-4 lg:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredItems.map((item: InventoryItem) => (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{item.name}</div>
                              <div className="text-sm text-gray-500">SKU: {item.sku}</div>
                            </div>
                          </td>
                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{item.currentStock}</div>
                            <div className="text-sm text-gray-500">Min: {item.minimumStock}</div>
                          </td>
                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{item.location?.warehouse || 'Not assigned'}</div>
                            <div className="text-sm text-gray-500">
                              {item.location ? `${item.location.zone}-${item.location.aisle}-${item.location.shelf}` : 'No location'}
                            </div>
                          </td>
                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ${(item.totalValue || 0).toFixed(2)}
                          </td>
                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(item.status)}
                          </td>
                          <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex gap-2 justify-end">
                              <Button size="sm" variant="outline" onClick={() => setSelectedItem(item)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => {
                                  setStockAdjustment({ ...stockAdjustment, itemId: item.id });
                                  setShowStockAdjustment(true);
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Reorder Alerts Tab */}
      {activeTab === 'reorder' && (
        <div className="space-y-4 lg:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                Reorder Alerts & Automated Procurement
              </CardTitle>
              <CardDescription>
                AI-powered stock level monitoring with automated reordering capabilities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reorderAlerts?.alerts?.map((alert: ReorderAlert) => (
                  <div key={alert.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{alert.itemName}</h3>
                        <p className="text-sm text-gray-600">
                          Current Stock: {alert.currentStock} | Reorder Point: {alert.reorderPoint}
                        </p>
                        <p className="text-sm text-gray-500">
                          Estimated depletion: {new Date(alert.estimatedDepletion).toLocaleDateString()}
                        </p>
                        {alert.supplier && (
                          <p className="text-sm text-gray-500">Supplier: {alert.supplier}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {getPriorityBadge(alert.priority)}
                        <Button
                          size="sm"
                          onClick={() => autoReorderMutation.mutate(alert.id)}
                          disabled={autoReorderMutation.isPending}
                          className="flex items-center gap-2"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          Auto Reorder ({alert.suggestedQuantity})
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {(!reorderAlerts?.alerts || reorderAlerts.alerts.length === 0) && (
                  <div className="text-center py-8">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">All Stock Levels Optimal</h3>
                    <p className="text-gray-600">No reorder alerts at this time. All items are properly stocked.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Space Optimization Tab */}
      {activeTab === 'optimization' && (
        <div className="space-y-4 lg:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  Space Utilization
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-blue-600 mb-2">
                      {spaceOptimization?.utilizationRate}%
                    </div>
                    <p className="text-gray-600">Overall warehouse utilization</p>
                  </div>
                  
                  <Progress value={spaceOptimization?.utilizationRate} className="h-4" />
                  
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">
                        {spaceOptimization?.totalItems.toLocaleString()}
                      </div>
                      <p className="text-sm text-gray-600">Total Items</p>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {warehousesData?.warehouses?.[0]?.usedCapacity || 0}
                      </div>
                      <p className="text-sm text-gray-600">Space Used (m²)</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-600" />
                  Optimization Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {spaceOptimization?.recommendations?.map((rec: any, index: number) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4">
                      <h4 className="font-medium text-gray-900 capitalize">{rec.type}</h4>
                      <p className="text-sm text-gray-600 mb-1">{rec.description}</p>
                      <p className="text-sm text-green-600 font-medium">{rec.impact}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Warehouse Zones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {warehousesData?.warehouses?.[0]?.zones?.map((zone: WarehouseZone) => (
                  <div key={zone.id} className="border rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">{zone.name}</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Capacity:</span>
                        <span>{zone.currentLoad}/{zone.capacity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Utilization:</span>
                        <span>{Math.round((zone.currentLoad / zone.capacity) * 100)}%</span>
                      </div>
                      <Progress value={(zone.currentLoad / zone.capacity) * 100} className="h-2" />
                      <div className="flex justify-between">
                        <span className="text-gray-600">Aisles:</span>
                        <span>{zone.aisles}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bins:</span>
                        <span>{zone.bins}</span>
                      </div>
                      {zone.temperature && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Temperature:</span>
                          <span>{zone.temperature}°C</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stock Movements Tab */}
      {activeTab === 'movements' && (
        <div className="space-y-4 lg:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-gray-600" />
                Recent Stock Movements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Stock Movement History</h3>
                <p className="text-gray-600 mb-4">Track all inventory movements and adjustments</p>
                <Button onClick={() => setShowStockAdjustment(true)} className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Record Movement
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Excel Import Results Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              {t('warehouse.importData')}
            </DialogTitle>
            <DialogDescription>
              Summary of the Excel file import process
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {importResults && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{importResults.inserted}</div>
                    <div className="text-sm text-green-800">Added</div>
                  </div>
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{importResults.updated}</div>
                    <div className="text-sm text-blue-800">Updated</div>
                  </div>
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{importResults.failed}</div>
                    <div className="text-sm text-red-800">Failed</div>
                  </div>
                </div>
                {importResults.errors.length > 0 && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <h4 className="text-sm font-medium text-red-800 mb-2">Errors:</h4>
                    <ul className="text-sm text-red-700 space-y-1">
                      {importResults.errors.slice(0, 5).map((error, index) => (
                        <li key={index}>• {error}</li>
                      ))}
                      {importResults.errors.length > 5 && (
                        <li>• ... and {importResults.errors.length - 5} more</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Item Dialog */}
      <Dialog open={showAddItem} onOpenChange={setShowAddItem}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] sm:max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add New Inventory Item
            </DialogTitle>
            <DialogDescription>
              Create a new item in your warehouse inventory system
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            <div>
              <Label htmlFor="sku">SKU *</Label>
              <Input
                id="sku"
                value={newItem.sku}
                onChange={(e) => setNewItem({...newItem, sku: e.target.value})}
                placeholder="Enter SKU"
              />
            </div>
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={newItem.name}
                onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                placeholder="Enter item name"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newItem.description}
                onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                placeholder="Enter item description"
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={newItem.category}
                onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                placeholder="Enter category"
              />
            </div>
            <div>
              <Label htmlFor="currentStock">Current Stock</Label>
              <Input
                id="currentStock"
                type="number"
                value={newItem.currentStock}
                onChange={(e) => setNewItem({...newItem, currentStock: parseInt(e.target.value) || 0})}
              />
            </div>
            <div>
              <Label htmlFor="minimumStock">Minimum Stock</Label>
              <Input
                id="minimumStock"
                type="number"
                value={newItem.minimumStock}
                onChange={(e) => setNewItem({...newItem, minimumStock: parseInt(e.target.value) || 0})}
              />
            </div>
            <div>
              <Label htmlFor="maximumStock">Maximum Stock</Label>
              <Input
                id="maximumStock"
                type="number"
                value={newItem.maximumStock}
                onChange={(e) => setNewItem({...newItem, maximumStock: parseInt(e.target.value) || 0})}
              />
            </div>
            <div>
              <Label htmlFor="reorderPoint">Reorder Point</Label>
              <Input
                id="reorderPoint"
                type="number"
                value={newItem.reorderPoint}
                onChange={(e) => setNewItem({...newItem, reorderPoint: parseInt(e.target.value) || 0})}
              />
            </div>
            <div>
              <Label htmlFor="reorderQuantity">Reorder Quantity</Label>
              <Input
                id="reorderQuantity"
                type="number"
                value={newItem.reorderQuantity}
                onChange={(e) => setNewItem({...newItem, reorderQuantity: parseInt(e.target.value) || 0})}
              />
            </div>
            <div>
              <Label htmlFor="unitPrice">Unit Price</Label>
              <Input
                id="unitPrice"
                type="number"
                step="0.01"
                value={newItem.unitPrice}
                onChange={(e) => setNewItem({...newItem, unitPrice: parseFloat(e.target.value) || 0})}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="barcode">Barcode & QR Code</Label>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    id="barcode"
                    value={newItem.barcode}
                    onChange={(e) => setNewItem({...newItem, barcode: e.target.value})}
                    placeholder="Enter barcode manually"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const timestamp = Date.now();
                      const randomId = Math.floor(Math.random() * 10000);
                      const generatedBarcode = `BC${timestamp.toString().slice(-6)}${randomId.toString().padStart(4, '0')}`;
                      const generatedQRCode = `QR${timestamp.toString().slice(-6)}${randomId.toString().padStart(4, '0')}`;
                      setNewItem({
                        ...newItem, 
                        barcode: generatedBarcode,
                        qrCode: generatedQRCode
                      });
                    }}
                  >
                    Generate
                  </Button>

                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="QR Code (auto-generated)"
                    value={newItem.qrCode || ''}
                    onChange={(e) => setNewItem({...newItem, qrCode: e.target.value})}
                    className="flex-1"
                  />
                </div>
                {newItem.barcode && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Barcode:</strong> {newItem.barcode}
                      {newItem.qrCode && (
                        <>
                          <br />
                          <strong>QR Code:</strong> {newItem.qrCode}
                        </>
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div>
              <Label htmlFor="supplier">Supplier</Label>
              <Input
                id="supplier"
                value={newItem.supplier}
                onChange={(e) => setNewItem({...newItem, supplier: e.target.value})}
                placeholder="Enter supplier name"
              />
            </div>
            <div>
              <Label htmlFor="warehouse">Warehouse</Label>
              <select
                id="warehouse"
                value={newItem.warehouse}
                onChange={(e) => setNewItem({...newItem, warehouse: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              >
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse: string) => (
                  <option key={warehouse} value={warehouse}>{warehouse}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="zone">Zone</Label>
              <Input
                id="zone"
                value={newItem.zone}
                onChange={(e) => setNewItem({...newItem, zone: e.target.value})}
                placeholder="Enter zone"
              />
            </div>
            <div>
              <Label htmlFor="aisle">Aisle</Label>
              <Input
                id="aisle"
                value={newItem.aisle}
                onChange={(e) => setNewItem({...newItem, aisle: e.target.value})}
                placeholder="Enter aisle"
              />
            </div>
            <div>
              <Label htmlFor="shelf">Shelf</Label>
              <Input
                id="shelf"
                value={newItem.shelf}
                onChange={(e) => setNewItem({...newItem, shelf: e.target.value})}
                placeholder="Enter shelf"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowAddItem(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => addItemMutation.mutate(newItem)}
              disabled={addItemMutation.isPending}
            >
              {addItemMutation.isPending ? t('warehouse.adding') : t('warehouse.addItem')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Stock Adjustment Dialog */}
      <Dialog open={showStockAdjustment} onOpenChange={setShowStockAdjustment}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5" />
              Stock Adjustment
            </DialogTitle>
            <DialogDescription>
              Record stock movement or adjustment
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="adjustmentType">Movement Type</Label>
              <select
                id="adjustmentType"
                value={stockAdjustment.type}
                onChange={(e) => setStockAdjustment({...stockAdjustment, type: e.target.value as any})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
              >
                <option value="in">Stock In</option>
                <option value="out">Stock Out</option>
                <option value="adjustment">Adjustment</option>
              </select>
            </div>
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                value={stockAdjustment.quantity}
                onChange={(e) => setStockAdjustment({...stockAdjustment, quantity: parseInt(e.target.value) || 0})}
              />
            </div>
            <div>
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                value={stockAdjustment.reason}
                onChange={(e) => setStockAdjustment({...stockAdjustment, reason: e.target.value})}
                placeholder="Enter reason for adjustment"
              />
            </div>
            <div>
              <Label htmlFor="batchNumber">Batch Number (Optional)</Label>
              <Input
                id="batchNumber"
                value={stockAdjustment.batchNumber}
                onChange={(e) => setStockAdjustment({...stockAdjustment, batchNumber: e.target.value})}
                placeholder="Enter batch number"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowStockAdjustment(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => stockAdjustmentMutation.mutate(stockAdjustment)}
              disabled={stockAdjustmentMutation.isPending}
            >
              {stockAdjustmentMutation.isPending ? 'Recording...' : 'Record Movement'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Item Details Dialog */}
      {selectedItem && (
        <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] sm:max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                {selectedItem.name}
              </DialogTitle>
              <DialogDescription>
                {t('warehouses.sku')}: {selectedItem.sku} | {getStatusBadge(selectedItem.status)}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">{t('warehouse.stockInformation')}</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.currentStock')}:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{selectedItem.currentStock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.minimumStock')}:</span>
                      <span className="text-gray-900 dark:text-white">{selectedItem.minimumStock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.maximumStock')}:</span>
                      <span className="text-gray-900 dark:text-white">{selectedItem.maximumStock}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.reorderPoint')}:</span>
                      <span className="text-gray-900 dark:text-white">{selectedItem.reorderPoint}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">{t('warehouse.location')} Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.warehouses')}:</span>
                      <span className="font-medium text-gray-900 dark:text-white">{selectedItem.location?.warehouse || t('warehouse.notAssigned')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.zone')}:</span>
                      <span className="text-gray-900 dark:text-white">{selectedItem.location?.zone || t('warehouse.notAssigned')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.aisles')}:</span>
                      <span className="text-gray-900 dark:text-white">{selectedItem.location?.aisle || t('warehouse.notAssigned')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">Shelf:</span>
                      <span className="text-gray-900 dark:text-white">{selectedItem.location?.shelf || t('warehouse.notAssigned')}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {selectedItem.description && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">{t('warehouse.description')}</h4>
                  <p className="text-sm text-gray-800 dark:text-gray-200">{selectedItem.description}</p>
                </div>
              )}
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">Financial Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.unitPrice')}:</span>
                      <span className="font-medium text-gray-900 dark:text-white">${(selectedItem?.unitPrice || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.totalValue')}:</span>
                      <span className="font-medium text-gray-900 dark:text-white">${(selectedItem?.totalValue || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                {selectedItem.dimensions && (
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white mb-2">{t('warehouse.dimensions')}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-800 dark:text-gray-200">{t('warehouse.length')} x {t('warehouse.width')} x {t('warehouse.height')}:</span>
                        <span className="text-gray-900 dark:text-white">{selectedItem.dimensions.length} x {selectedItem.dimensions.width} x {selectedItem.dimensions.height} cm</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-800 dark:text-gray-200">{t('warehouse.weight')}:</span>
                        <span className="text-gray-900 dark:text-white">{selectedItem.dimensions.weight} kg</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">{t('warehouse.additionalInformation')}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  {selectedItem.supplier && (
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.supplier')}:</span>
                      <span className="text-gray-900 dark:text-white">{selectedItem.supplier}</span>
                    </div>
                  )}
                  {selectedItem.barcode && (
                    <div className="flex justify-between">
                      <span className="text-gray-800 dark:text-gray-200">{t('warehouse.barcode')}:</span>
                      <span className="font-mono text-gray-900 dark:text-white">{selectedItem.barcode}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-800 dark:text-gray-200">{t('warehouse.lastRestocked')}:</span>
                    <span className="text-gray-900 dark:text-white">{selectedItem.lastRestocked ? new Date(selectedItem.lastRestocked).toLocaleDateString() : 'Invalid Date'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-800 dark:text-gray-200">{t('warehouse.category')}:</span>
                    <span className="text-gray-900 dark:text-white">{selectedItem.category}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setSelectedItem(null)}>
                {t('warehouses.close')}
              </Button>
              <Button 
                onClick={() => {
                  setStockAdjustment({ ...stockAdjustment, itemId: selectedItem.id });
                  setSelectedItem(null);
                  setShowStockAdjustment(true);
                }}
              >
                {t('warehouses.adjustStock')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Add Warehouse Dialog */}
      <Dialog open={showAddWarehouse} onOpenChange={setShowAddWarehouse}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Warehouse</DialogTitle>
            <DialogDescription>
              Create a new warehouse facility to manage your inventory locations.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-name" className="text-right">
                Name
              </Label>
              <Input
                id="warehouse-name"
                value={newWarehouse.name}
                onChange={(e) => setNewWarehouse({ ...newWarehouse, name: e.target.value })}
                className="col-span-3"
                placeholder="e.g., Main Distribution Center"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-location" className="text-right">
                Location
              </Label>
              <Input
                id="warehouse-location"
                value={newWarehouse.location}
                onChange={(e) => setNewWarehouse({ ...newWarehouse, location: e.target.value })}
                className="col-span-3"
                placeholder="e.g., Berlin, Germany"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-capacity" className="text-right">
                Capacity (m²)
              </Label>
              <Input
                id="warehouse-capacity"
                value={newWarehouse.capacity}
                onChange={(e) => setNewWarehouse({ ...newWarehouse, capacity: e.target.value })}
                className="col-span-3"
                type="number"
                placeholder="e.g., 10000"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-manager" className="text-right">
                Manager
              </Label>
              <Input
                id="warehouse-manager"
                value={newWarehouse.manager}
                onChange={(e) => setNewWarehouse({ ...newWarehouse, manager: e.target.value })}
                className="col-span-3"
                placeholder="e.g., John Smith"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-contact" className="text-right">
                Contact
              </Label>
              <Input
                id="warehouse-contact"
                value={newWarehouse.contact}
                onChange={(e) => setNewWarehouse({ ...newWarehouse, contact: e.target.value })}
                className="col-span-3"
                placeholder="e.g., +49 123 456 789"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="warehouse-description" className="text-right">
                Description
              </Label>
              <Textarea
                id="warehouse-description"
                value={newWarehouse.description}
                onChange={(e) => setNewWarehouse({ ...newWarehouse, description: e.target.value })}
                className="col-span-3"
                placeholder="Optional description of the warehouse facility"
                rows={3}
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowAddWarehouse(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => addWarehouseMutation.mutate(newWarehouse)}
              disabled={addWarehouseMutation.isPending || !newWarehouse.name || !newWarehouse.location}
            >
              {addWarehouseMutation.isPending ? 'Creating...' : 'Create Warehouse'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}