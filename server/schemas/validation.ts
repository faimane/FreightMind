import { z } from 'zod';

// User validation schemas
export const userLoginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// User registration schema
export const userRegistrationSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address"),
  fullName: z.string().min(1, "Full name is required"),
  invitationToken: z.string().optional(),
});

// Generic pagination schema
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  sortBy: z.string().optional(),
  sortDir: z.enum(['asc', 'desc']).optional().default('asc'),
});

// Warehouse query schema
export const warehouseQuerySchema = z.object({
  name: z.string().optional(),
  location: z.string().optional(),
  minCapacity: z.coerce.number().optional(),
  maxCapacity: z.coerce.number().optional(),
  ...paginationSchema.shape,
});

// Warehouse ID parameter schema
export const warehouseParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

// Inventory query schema
export const inventoryQuerySchema = z.object({
  warehouseId: z.coerce.number().int().positive().optional(),
  name: z.string().optional(),
  category: z.string().optional(),
  minQuantity: z.coerce.number().optional(),
  maxQuantity: z.coerce.number().optional(),
  reorderRequired: z.coerce.boolean().optional(),
  ...paginationSchema.shape,
});

// Shipment query schema
export const shipmentQuerySchema = z.object({
  status: z.string().optional(),
  origin: z.string().optional(),
  destination: z.string().optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  userId: z.coerce.number().optional(),
  trackingNumber: z.string().optional(),
  shipmentType: z.string().optional(),
  priority: z.string().optional(),
  ...paginationSchema.shape,
});

// Dashboard metrics query schema
export const dashboardQuerySchema = z.object({
  timeframe: z.enum(['day', 'week', 'month', 'year']).default('week'),
  includeMetrics: z.array(
    z.enum(['shipments', 'inventory', 'warehouses', 'activity'])
  ).optional(),
});

// User invitation schema
export const invitationSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  role: z.enum(["user", "admin", "warehouse_staff", "driver"], {
    errorMap: () => ({ message: "Please select a valid role" }),
  }),
});