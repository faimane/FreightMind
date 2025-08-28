import { db } from '@db';
import { users, userSubscriptions } from '@shared/schema';
import { eq, and, gte, lt, desc, sum, count } from 'drizzle-orm';
import { pgTable, serial, integer, decimal, timestamp, text, json, index, boolean } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

/**
 * AI Usage Tracking Service
 * Tracks AI API calls, costs, and usage patterns for business intelligence
 */

// AI Usage Tracking Table Schema (add to shared/schema.ts later if needed)
export const aiUsageLog = pgTable("ai_usage_log", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  subscriptionId: integer("subscription_id").references(() => userSubscriptions.id),
  
  // API Call Details
  service: text("service").notNull(), // 'anthropic', 'openai', etc.
  model: text("model").notNull(), // 'claude-3-sonnet', 'gpt-4', etc.
  endpoint: text("endpoint").notNull(), // '/api/ai/recommendations', etc.
  
  // Usage Metrics
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  totalTokens: integer("total_tokens").notNull().default(0),
  
  // Cost Tracking
  costUsd: decimal("cost_usd", { precision: 10, scale: 6 }).notNull().default("0"),
  billingModel: text("billing_model").notNull().default("token"), // 'token', 'request', 'minute'
  
  // Request Context
  requestType: text("request_type").notNull(), // 'route_optimization', 'recommendation', 'analysis'
  responseTime: integer("response_time_ms"), // Response time in milliseconds
  success: boolean("success").notNull().default(true),
  errorMessage: text("error_message"),
  
  // Metadata
  requestMetadata: json("request_metadata"), // Store request parameters for analysis
  responseMetadata: json("response_metadata"), // Store response metadata
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_ai_usage_user_id").on(table.userId),
  serviceIdx: index("idx_ai_usage_service").on(table.service),
  createdAtIdx: index("idx_ai_usage_created_at").on(table.createdAt),
  costIdx: index("idx_ai_usage_cost").on(table.costUsd),
}));

export type AIUsageLog = typeof aiUsageLog.$inferSelect;
export type AIUsageLogInsert = typeof aiUsageLog.$inferInsert;

/**
 * AI Service Cost Configuration
 */
export const AI_SERVICE_COSTS = {
  anthropic: {
    'claude-3-sonnet-20240229': {
      inputCostPer1kTokens: 0.003,   // $0.003 per 1K input tokens
      outputCostPer1kTokens: 0.015,  // $0.015 per 1K output tokens
    },
    'claude-3-haiku-20240307': {
      inputCostPer1kTokens: 0.00025, // $0.00025 per 1K input tokens
      outputCostPer1kTokens: 0.00125, // $0.00125 per 1K output tokens
    }
  },
  openai: {
    'gpt-4': {
      inputCostPer1kTokens: 0.03,    // $0.03 per 1K input tokens
      outputCostPer1kTokens: 0.06,   // $0.06 per 1K output tokens
    },
    'gpt-3.5-turbo': {
      inputCostPer1kTokens: 0.0015,  // $0.0015 per 1K input tokens
      outputCostPer1kTokens: 0.002,  // $0.002 per 1K output tokens
    }
  }
} as const;

/**
 * Calculate cost for AI API usage
 */
export function calculateAICost(
  service: keyof typeof AI_SERVICE_COSTS,
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const serviceConfig = AI_SERVICE_COSTS[service];
  if (!serviceConfig || !serviceConfig[model as keyof typeof serviceConfig]) {
    console.warn(`Unknown AI service/model: ${service}/${model}, using default cost`);
    return (inputTokens + outputTokens) * 0.001; // Default fallback cost
  }
  
  const modelConfig = serviceConfig[model as keyof typeof serviceConfig];
  const inputCost = (inputTokens / 1000) * modelConfig.inputCostPer1kTokens;
  const outputCost = (outputTokens / 1000) * modelConfig.outputCostPer1kTokens;
  
  return inputCost + outputCost;
}

/**
 * Log AI API usage for cost tracking and analytics
 */
export async function logAIUsage(usage: Omit<AIUsageLogInsert, 'id' | 'createdAt' | 'costUsd'> & {
  service: keyof typeof AI_SERVICE_COSTS;
  model: string;
}): Promise<AIUsageLog> {
  const cost = calculateAICost(
    usage.service,
    usage.model,
    usage.inputTokens || 0,
    usage.outputTokens || 0
  );
  
  const usageRecord: AIUsageLogInsert = {
    ...usage,
    costUsd: cost.toFixed(6),
    totalTokens: (usage.inputTokens || 0) + (usage.outputTokens || 0)
  };
  
  try {
    const [inserted] = await db.insert(aiUsageLog).values(usageRecord).returning();
    return inserted;
  } catch (error) {
    console.error('Failed to log AI usage:', error);
    throw error;
  }
}

/**
 * Get AI usage statistics for a user
 */
export async function getUserAIUsageStats(userId: number, days: number = 30) {
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  try {
    // Get total usage and costs
    const totalStats = await db
      .select({
        totalCalls: count(),
        totalCost: sum(aiUsageLog.costUsd),
        totalTokens: sum(aiUsageLog.totalTokens),
        totalInputTokens: sum(aiUsageLog.inputTokens),
        totalOutputTokens: sum(aiUsageLog.outputTokens),
      })
      .from(aiUsageLog)
      .where(
        and(
          eq(aiUsageLog.userId, userId),
          gte(aiUsageLog.createdAt, startDate)
        )
      );
    
    // Get usage by service
    const serviceStats = await db
      .select({
        service: aiUsageLog.service,
        calls: count(),
        cost: sum(aiUsageLog.costUsd),
        tokens: sum(aiUsageLog.totalTokens),
      })
      .from(aiUsageLog)
      .where(
        and(
          eq(aiUsageLog.userId, userId),
          gte(aiUsageLog.createdAt, startDate)
        )
      )
      .groupBy(aiUsageLog.service);
    
    // Get recent usage (last 10 calls)
    const recentUsage = await db
      .select()
      .from(aiUsageLog)
      .where(eq(aiUsageLog.userId, userId))
      .orderBy(desc(aiUsageLog.createdAt))
      .limit(10);
    
    return {
      period: `${days} days`,
      total: totalStats[0] || {
        totalCalls: 0,
        totalCost: "0",
        totalTokens: 0,
        totalInputTokens: 0,
        totalOutputTokens: 0,
      },
      byService: serviceStats,
      recentUsage,
    };
  } catch (error) {
    console.error('Failed to get AI usage stats:', error);
    throw error;
  }
}

/**
 * Get organization-wide AI usage statistics
 */
export async function getOrganizationAIUsageStats(days: number = 30) {
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  try {
    // Get total organization usage
    const totalStats = await db
      .select({
        totalCalls: count(),
        totalCost: sum(aiUsageLog.costUsd),
        totalTokens: sum(aiUsageLog.totalTokens),
        uniqueUsers: count(aiUsageLog.userId), // Note: This is not exactly unique count
      })
      .from(aiUsageLog)
      .where(gte(aiUsageLog.createdAt, startDate));
    
    // Get top users by cost
    const topUsers = await db
      .select({
        userId: aiUsageLog.userId,
        totalCost: sum(aiUsageLog.costUsd),
        totalCalls: count(),
      })
      .from(aiUsageLog)
      .leftJoin(users, eq(aiUsageLog.userId, users.id))
      .where(gte(aiUsageLog.createdAt, startDate))
      .groupBy(aiUsageLog.userId)
      .orderBy(desc(sum(aiUsageLog.costUsd)))
      .limit(10);
    
    // Get usage trends by day
    const dailyTrends = await db
      .select({
        date: sql<string>`DATE(${aiUsageLog.createdAt})`.as('date'),
        calls: count(),
        cost: sum(aiUsageLog.costUsd),
      })
      .from(aiUsageLog)
      .where(gte(aiUsageLog.createdAt, startDate))
      .groupBy(sql`DATE(${aiUsageLog.createdAt})`)
      .orderBy(sql`DATE(${aiUsageLog.createdAt})`);
    
    return {
      period: `${days} days`,
      total: totalStats[0] || {
        totalCalls: 0,
        totalCost: "0",
        totalTokens: 0,
        uniqueUsers: 0,
      },
      topUsers,
      dailyTrends,
    };
  } catch (error) {
    console.error('Failed to get organization AI usage stats:', error);
    throw error;
  }
}

/**
 * Check if user has exceeded AI usage limits
 */
export async function checkAIUsageLimits(userId: number): Promise<{
  withinLimits: boolean;
  dailyUsage: number;
  monthlyUsage: number;
  dailyLimit: number;
  monthlyLimit: number;
  warningLevel?: 'none' | 'warning' | 'critical';
}> {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  try {
    // Get daily usage
    const [dailyUsage] = await db
      .select({ totalCost: sum(aiUsageLog.costUsd) })
      .from(aiUsageLog)
      .where(
        and(
          eq(aiUsageLog.userId, userId),
          gte(aiUsageLog.createdAt, startOfDay)
        )
      );
    
    // Get monthly usage
    const [monthlyUsage] = await db
      .select({ totalCost: sum(aiUsageLog.costUsd) })
      .from(aiUsageLog)
      .where(
        and(
          eq(aiUsageLog.userId, userId),
          gte(aiUsageLog.createdAt, startOfMonth)
        )
      );
    
    // TODO: Get user's plan limits from subscription
    // For now, use default limits
    const dailyLimit = 10.00; // $10 per day
    const monthlyLimit = 100.00; // $100 per month
    
    const dailyCost = parseFloat(dailyUsage?.totalCost || "0");
    const monthlyCost = parseFloat(monthlyUsage?.totalCost || "0");
    
    const withinLimits = dailyCost <= dailyLimit && monthlyCost <= monthlyLimit;
    
    let warningLevel: 'none' | 'warning' | 'critical' = 'none';
    if (dailyCost > dailyLimit * 0.8 || monthlyCost > monthlyLimit * 0.8) {
      warningLevel = 'warning';
    }
    if (dailyCost > dailyLimit * 0.95 || monthlyCost > monthlyLimit * 0.95) {
      warningLevel = 'critical';
    }
    
    return {
      withinLimits,
      dailyUsage: dailyCost,
      monthlyUsage: monthlyCost,
      dailyLimit,
      monthlyLimit,
      warningLevel,
    };
  } catch (error) {
    console.error('Failed to check AI usage limits:', error);
    // Default to allowing usage if check fails
    return {
      withinLimits: true,
      dailyUsage: 0,
      monthlyUsage: 0,
      dailyLimit: 10,
      monthlyLimit: 100,
    };
  }
}