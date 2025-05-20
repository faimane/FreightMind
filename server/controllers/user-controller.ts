/**
 * User Controller
 * Handles API requests related to User management
 */

import { Request, Response, NextFunction } from "express";
import { BaseController } from "./base-controller";
import { UserRepository } from "../repositories/user-repository";
import { User, insertUserSchema, users } from "@shared/schema";
import { z } from "zod";
import logger from "../services/logger";
import bcrypt from "bcryptjs";
import { AppError } from "../middleware/error-handler";

// Define validation schemas
const updateUserSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").optional(),
  email: z.string().email("Must provide a valid email").optional(),
  fullName: z.string().min(2, "Full name must be at least 2 characters").optional(),
  role: z.enum(["admin", "warehouse_staff", "driver", "user"]).optional(),
  firebaseUid: z.string().optional().nullable(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
});

// Query parameters schema for user listing
const userQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  username: z.string().optional(),
  email: z.string().optional(),
  role: z.enum(["admin", "warehouse_staff", "driver", "user"]).optional(),
  orderBy: z.enum(["id", "username", "email", "createdAt"]).default("id"),
  order: z.enum(["asc", "desc"]).default("asc"),
  includeDeleted: z.preprocess(
    (val) => val === "true" || val === true, 
    z.boolean().default(false)
  ),
});

export class UserController extends BaseController {
  private userRepository: UserRepository;

  constructor() {
    super();
    this.userRepository = new UserRepository();
  }

  /**
   * Get all users with pagination and filtering
   */
  getAllUsers = this.handleRequest(async (req: Request, res: Response) => {
    try {
      // Validate and parse query parameters
      const queryParams = userQuerySchema.parse(req.query);
      
      const { 
        page, 
        pageSize, 
        username, 
        email, 
        role, 
        orderBy, 
        order,
        includeDeleted 
      } = queryParams;
      
      // Build filter options
      const filters: Record<string, any> = {};
      
      if (username) filters.username = username;
      if (email) filters.email = email;
      if (role) filters.role = role;
      if (includeDeleted !== undefined) filters.includeDeleted = includeDeleted;
      
      // Get users from repository
      const { data, total } = await this.userRepository.findAll(
        { page, pageSize, orderBy, order },
        filters
      );
      
      // Remove password from response
      const sanitizedUsers = data.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      
      return this.sendSuccess(res, sanitizedUsers, "Users retrieved successfully", 200, {
        pagination: {
          page,
          pageSize,
          totalItems: total,
          totalPages: Math.ceil(total / pageSize)
        }
      });
    } catch (error: any) {
      // Let the error handler middleware catch ZodErrors and other issues
      throw error;
    }
  });

  /**
   * Get user by ID
   */
  getUserById = this.handleRequest(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return this.sendError(res, "Invalid user ID", 400);
    }
    
    const user = await this.userRepository.findById(parseInt(id));
    
    if (!user) {
      return this.sendError(res, "User not found", 404);
    }
    
    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    
    return this.sendSuccess(res, userWithoutPassword, "User retrieved successfully");
  });

  /**
   * Create a new user
   */
  createUser = this.handleRequest(async (req: Request, res: Response) => {
    try {
      // Validate request body against schema
      const userData = insertUserSchema.parse(req.body);
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      // Create user with hashed password
      const newUser = await this.userRepository.create({
        ...userData,
        password: hashedPassword
      });
      
      // Remove password from response
      const { password, ...userWithoutPassword } = newUser;
      
      logger.info(`User created: ${newUser.id}`, {
        userId: newUser.id,
        createdBy: (req.user as any)?.id || 'unauthenticated'
      });
      
      return this.sendSuccess(res, userWithoutPassword, "User created successfully", 201);
    } catch (error: any) {
      // Let the error handler middleware catch ZodErrors and other issues
      throw error;
    }
  });

  /**
   * Update a user
   */
  updateUser = this.handleRequest(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return this.sendError(res, "Invalid user ID", 400);
    }
    
    try {
      // Validate request body against update schema
      const updateData = updateUserSchema.parse(req.body);
      
      // Check if password is being updated
      if (updateData.password) {
        const salt = await bcrypt.genSalt(10);
        updateData.password = await bcrypt.hash(updateData.password, salt);
      }
      
      // Update user
      const updatedUser = await this.userRepository.update(parseInt(id), updateData);
      
      // Remove password from response
      const { password, ...userWithoutPassword } = updatedUser;
      
      logger.info(`User updated: ${id}`, {
        userId: id,
        updatedBy: (req.user as any)?.id || 'unauthenticated'
      });
      
      return this.sendSuccess(res, userWithoutPassword, "User updated successfully");
    } catch (error: any) {
      // Let the error handler middleware catch ZodErrors and other issues
      throw error;
    }
  });

  /**
   * Soft delete a user
   */
  deleteUser = this.handleRequest(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return this.sendError(res, "Invalid user ID", 400);
    }
    
    try {
      // Don't allow users to delete themselves
      if ((req.user as any)?.id === parseInt(id)) {
        return this.sendError(res, "Cannot delete your own account", 400);
      }
      
      await this.userRepository.softDelete(parseInt(id));
      
      logger.info(`User deleted: ${id}`, {
        userId: id,
        deletedBy: (req.user as any)?.id || 'unauthenticated'
      });
      
      return this.sendSuccess(res, null, "User deleted successfully");
    } catch (error: any) {
      // Let the error handler middleware catch AppErrors and other issues
      throw error;
    }
  });

  /**
   * Restore a soft-deleted user
   */
  restoreUser = this.handleRequest(async (req: Request, res: Response) => {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return this.sendError(res, "Invalid user ID", 400);
    }
    
    try {
      const restoredUser = await this.userRepository.restore(parseInt(id));
      
      // Remove password from response
      const { password, ...userWithoutPassword } = restoredUser;
      
      logger.info(`User restored: ${id}`, {
        userId: id,
        restoredBy: (req.user as any)?.id || 'unauthenticated'
      });
      
      return this.sendSuccess(res, userWithoutPassword, "User restored successfully");
    } catch (error: any) {
      // Let the error handler middleware catch AppErrors and other issues
      throw error;
    }
  });
  
  /**
   * Get current authenticated user
   */
  getCurrentUser = this.handleRequest(async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || !req.user) {
      return this.sendError(res, "Not authenticated", 401);
    }
    
    const user = req.user as User;
    
    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    
    return this.sendSuccess(res, userWithoutPassword, "Current user retrieved successfully");
  });
}