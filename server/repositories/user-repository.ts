/**
 * User Repository
 * Handles database operations for the Users entity
 */

import { users, User, InsertUser } from "@shared/schema";
import { db } from "../../db";
import { eq, and, sql, desc } from "drizzle-orm";
import logger from "../services/logger";
import { AppError } from "../middleware/error-handler";
import type { PaginationOptions, FilterOptions } from "./base-repository";

export class UserRepository {
  /**
   * Find all users with pagination and filtering
   */
  async findAll(
    options: PaginationOptions = {},
    filters: FilterOptions = {}
  ): Promise<{ data: User[], total: number }> {
    try {
      const { 
        page = 1, 
        pageSize = 20, 
        orderBy = "id", 
        order = "asc" 
      } = options;
      
      const offset = (page - 1) * pageSize;
      
      // Build query with filters
      let query = db.select().from(users);
      
      // Apply filters
      if (filters.username) {
        query = query.where(sql`lower(${users.username}) like ${`%${filters.username.toLowerCase()}%`}`);
      }
      
      if (filters.role) {
        query = query.where(eq(users.role, filters.role));
      }
      
      if (filters.email) {
        query = query.where(sql`lower(${users.email}) like ${`%${filters.email.toLowerCase()}%`}`);
      }
      
      // Exclude deleted users by default unless explicitly included
      if (filters.includeDeleted !== true) {
        query = query.where(eq(users.isDeleted, false));
      }
      
      // Count total users for pagination
      const [countResult] = await db.select({
        count: sql<number>`count(*)`,
      }).from(users)
        .where(
          filters.includeDeleted !== true 
            ? eq(users.isDeleted, false)
            : undefined
        );
        
      const total = Number(countResult?.count || 0);
      
      // Apply sorting
      if (orderBy === "createdAt") {
        query = query.orderBy(order === "asc" ? users.createdAt : desc(users.createdAt));
      } else if (orderBy === "username") {
        query = query.orderBy(order === "asc" ? users.username : desc(users.username));
      } else if (orderBy === "email") {
        query = query.orderBy(order === "asc" ? users.email : desc(users.email));
      } else {
        // Default sort by ID
        query = query.orderBy(order === "asc" ? users.id : desc(users.id));
      }
      
      // Apply pagination
      query = query.limit(pageSize).offset(offset);
      
      // Execute query
      const data = await query;
      
      return { data, total };
    } catch (error: any) {
      logger.error(`Error in UserRepository.findAll: ${error.message}`);
      throw new AppError(`Failed to fetch users: ${error.message}`, 500);
    }
  }

  /**
   * Find a user by ID
   */
  async findById(id: number): Promise<User | null> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(and(
          eq(users.id, id),
          eq(users.isDeleted, false)
        ))
        .limit(1);
      
      return user || null;
    } catch (error: any) {
      logger.error(`Error in UserRepository.findById: ${error.message}`);
      throw new AppError(`Failed to fetch user: ${error.message}`, 500);
    }
  }

  /**
   * Find a user by username
   */
  async findByUsername(username: string): Promise<User | null> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(and(
          eq(users.username, username),
          eq(users.isDeleted, false)
        ))
        .limit(1);
      
      return user || null;
    } catch (error: any) {
      logger.error(`Error in UserRepository.findByUsername: ${error.message}`);
      throw new AppError(`Failed to fetch user by username: ${error.message}`, 500);
    }
  }

  /**
   * Find a user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(and(
          eq(users.email, email),
          eq(users.isDeleted, false)
        ))
        .limit(1);
      
      return user || null;
    } catch (error: any) {
      logger.error(`Error in UserRepository.findByEmail: ${error.message}`);
      throw new AppError(`Failed to fetch user by email: ${error.message}`, 500);
    }
  }

  /**
   * Find a user by Firebase UID
   */
  async findByFirebaseUid(firebaseUid: string): Promise<User | null> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(and(
          eq(users.firebaseUid, firebaseUid),
          eq(users.isDeleted, false)
        ))
        .limit(1);
      
      return user || null;
    } catch (error: any) {
      logger.error(`Error in UserRepository.findByFirebaseUid: ${error.message}`);
      throw new AppError(`Failed to fetch user by Firebase UID: ${error.message}`, 500);
    }
  }

  /**
   * Create a new user
   */
  async create(userData: InsertUser): Promise<User> {
    try {
      // Check if username already exists
      const existingUsername = await this.findByUsername(userData.username);
      if (existingUsername) {
        throw new AppError("Username already exists", 400);
      }
      
      // Check if email already exists
      const existingEmail = await this.findByEmail(userData.email);
      if (existingEmail) {
        throw new AppError("Email already exists", 400);
      }
      
      const [newUser] = await db
        .insert(users)
        .values(userData)
        .returning();
      
      return newUser;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      
      logger.error(`Error in UserRepository.create: ${error.message}`);
      throw new AppError(`Failed to create user: ${error.message}`, 500);
    }
  }

  /**
   * Update a user by ID
   */
  async update(id: number, userData: Partial<User>): Promise<User> {
    try {
      // Check if user exists
      const existingUser = await this.findById(id);
      if (!existingUser) {
        throw new AppError("User not found", 404);
      }
      
      // If updating username, check if it already exists
      if (userData.username && userData.username !== existingUser.username) {
        const existingUsername = await this.findByUsername(userData.username);
        if (existingUsername) {
          throw new AppError("Username already exists", 400);
        }
      }
      
      // If updating email, check if it already exists
      if (userData.email && userData.email !== existingUser.email) {
        const existingEmail = await this.findByEmail(userData.email);
        if (existingEmail) {
          throw new AppError("Email already exists", 400);
        }
      }
      
      const [updatedUser] = await db
        .update(users)
        .set({
          ...userData,
          updatedAt: new Date()
        })
        .where(eq(users.id, id))
        .returning();
      
      return updatedUser;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      
      logger.error(`Error in UserRepository.update: ${error.message}`);
      throw new AppError(`Failed to update user: ${error.message}`, 500);
    }
  }

  /**
   * Soft delete a user by ID
   */
  async softDelete(id: number): Promise<User> {
    try {
      const [deletedUser] = await db
        .update(users)
        .set({
          isDeleted: true,
          deletedAt: new Date(),
          updatedAt: new Date()
        })
        .where(eq(users.id, id))
        .returning();
      
      if (!deletedUser) {
        throw new AppError("User not found", 404);
      }
      
      return deletedUser;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      
      logger.error(`Error in UserRepository.softDelete: ${error.message}`);
      throw new AppError(`Failed to delete user: ${error.message}`, 500);
    }
  }

  /**
   * Hard delete a user by ID (use with caution)
   */
  async hardDelete(id: number): Promise<void> {
    try {
      const result = await db
        .delete(users)
        .where(eq(users.id, id))
        .returning({ id: users.id });
      
      if (result.length === 0) {
        throw new AppError("User not found", 404);
      }
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      
      logger.error(`Error in UserRepository.hardDelete: ${error.message}`);
      throw new AppError(`Failed to permanently delete user: ${error.message}`, 500);
    }
  }

  /**
   * Restore a soft-deleted user
   */
  async restore(id: number): Promise<User> {
    try {
      const [restoredUser] = await db
        .update(users)
        .set({
          isDeleted: false,
          deletedAt: null,
          updatedAt: new Date()
        })
        .where(eq(users.id, id))
        .returning();
      
      if (!restoredUser) {
        throw new AppError("User not found", 404);
      }
      
      return restoredUser;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      
      logger.error(`Error in UserRepository.restore: ${error.message}`);
      throw new AppError(`Failed to restore user: ${error.message}`, 500);
    }
  }
}