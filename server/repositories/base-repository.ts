/**
 * Base Repository class
 * Provides common database operations for all entities
 */

import { db } from "../../db";
import { eq, asc, desc, sql } from "drizzle-orm";
import logger from "../services/logger";
import { AppError } from "../middleware/error-handler";

export interface PaginationOptions {
  page?: number;
  pageSize?: number;
  orderBy?: string;
  order?: "asc" | "desc";
}

export interface FilterOptions {
  [key: string]: any;
}

export class BaseRepository<T, InsertT, UpdateT, SelectT = T> {
  protected table: any; // Drizzle table
  protected tableName: string;
  
  constructor(table: any) {
    this.table = table;
    this.tableName = table._.name;
  }

  /**
   * Find all records with pagination and ordering
   */
  async findAll(
    options: PaginationOptions = {},
    filters: FilterOptions = {}
  ): Promise<{ data: SelectT[], total: number }> {
    try {
      const { 
        page = 1, 
        pageSize = 20, 
        orderBy = "id", 
        order = "asc" 
      } = options;
      
      const offset = (page - 1) * pageSize;
      
      // Build query with filters
      let query = db.select().from(this.table);
      
      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          if (this.table[key]) {
            query = query.where(eq(this.table[key], value));
          }
        }
      });
      
      // Count total records (for pagination)
      const countResult = await db.select({
        count: sql<number>`count(*)`
      }).from(this.table)
        .where(filters)
        .execute();
      
      const total = countResult[0]?.count || 0;
      
      // Apply pagination and ordering
      if (this.table[orderBy]) {
        query = query.orderBy(order === "asc" ? asc(this.table[orderBy]) : desc(this.table[orderBy]));
      }
      
      query = query.limit(pageSize).offset(offset);
      
      // Execute query
      const data = await query;
      
      return { data: data as SelectT[], total };
    } catch (error: any) {
      logger.error(`Database error in ${this.tableName}.findAll: ${error.message}`);
      throw new AppError(`Failed to fetch ${this.tableName}: ${error.message}`, 500);
    }
  }

  /**
   * Find one record by id
   */
  async findById(id: number | string): Promise<SelectT | null> {
    try {
      const [result] = await db
        .select()
        .from(this.table)
        .where(eq(this.table.id, id))
        .limit(1);
      
      return result as SelectT || null;
    } catch (error: any) {
      logger.error(`Database error in ${this.tableName}.findById: ${error.message}`);
      throw new AppError(`Failed to fetch ${this.tableName}: ${error.message}`, 500);
    }
  }

  /**
   * Find one record by custom field
   */
  async findByField(field: string, value: any): Promise<SelectT | null> {
    try {
      if (!this.table[field]) {
        throw new Error(`Field '${field}' does not exist in ${this.tableName} table`);
      }

      const [result] = await db
        .select()
        .from(this.table)
        .where(eq(this.table[field], value))
        .limit(1);
      
      return result as SelectT || null;
    } catch (error: any) {
      logger.error(`Database error in ${this.tableName}.findByField: ${error.message}`);
      throw new AppError(`Failed to fetch ${this.tableName} by ${field}: ${error.message}`, 500);
    }
  }

  /**
   * Create a new record
   */
  async create(data: InsertT): Promise<SelectT> {
    try {
      const [result] = await db
        .insert(this.table)
        .values(data)
        .returning();
      
      return result as SelectT;
    } catch (error: any) {
      logger.error(`Database error in ${this.tableName}.create: ${error.message}`);
      throw new AppError(`Failed to create ${this.tableName}: ${error.message}`, 500);
    }
  }

  /**
   * Update a record by id
   */
  async update(id: number | string, data: UpdateT): Promise<SelectT> {
    try {
      const [result] = await db
        .update(this.table)
        .set(data)
        .where(eq(this.table.id, id))
        .returning();
      
      if (!result) {
        throw new AppError(`${this.tableName} with ID ${id} not found`, 404);
      }
      
      return result as SelectT;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      
      logger.error(`Database error in ${this.tableName}.update: ${error.message}`);
      throw new AppError(`Failed to update ${this.tableName}: ${error.message}`, 500);
    }
  }

  /**
   * Delete a record by id
   */
  async delete(id: number | string): Promise<SelectT> {
    try {
      const [result] = await db
        .delete(this.table)
        .where(eq(this.table.id, id))
        .returning();
      
      if (!result) {
        throw new AppError(`${this.tableName} with ID ${id} not found`, 404);
      }
      
      return result as SelectT;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      
      logger.error(`Database error in ${this.tableName}.delete: ${error.message}`);
      throw new AppError(`Failed to delete ${this.tableName}: ${error.message}`, 500);
    }
  }

  /**
   * Begin a database transaction
   * Use this for operations that require multiple database changes
   */
  async transaction<T>(callback: () => Promise<T>): Promise<T> {
    // The actual transaction implementation depends on the database driver
    // For PostgreSQL with Drizzle, we would need to implement this differently
    // This is a placeholder implementation
    try {
      const result = await callback();
      return result;
    } catch (error: any) {
      logger.error(`Transaction error in ${this.tableName}: ${error.message}`);
      throw new AppError(`Transaction failed: ${error.message}`, 500);
    }
  }
}