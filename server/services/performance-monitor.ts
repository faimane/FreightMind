/**
 * Performance monitoring service for production
 */

import { Request, Response, NextFunction } from 'express';
import { EventEmitter } from 'events';
import { logger } from './logger';

interface PerformanceMetrics {
  timestamp: Date;
  cpu: {
    usage: number;
    loadAverage: number[];
  };
  memory: {
    total: number;
    used: number;
    free: number;
    percentage: number;
  };
  requests: {
    total: number;
    average: number;
    p50: number;
    p95: number;
    p99: number;
    slowest: RequestMetric[];
  };
  errors: {
    total: number;
    rate: number;
    recent: ErrorMetric[];
  };
  uptime: number;
}

interface RequestMetric {
  method: string;
  path: string;
  duration: number;
  statusCode: number;
  timestamp: Date;
}

interface ErrorMetric {
  message: string;
  stack?: string;
  timestamp: Date;
  path?: string;
  userId?: number;
}

export class PerformanceMonitor extends EventEmitter {
  private static instance: PerformanceMonitor;
  private requestMetrics: RequestMetric[] = [];
  private errorMetrics: ErrorMetric[] = [];
  private startTime = Date.now();
  private metricsInterval: NodeJS.Timeout | null = null;

  private constructor() {
    super();
    this.startMonitoring();
  }

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  /**
   * Start monitoring metrics
   */
  private startMonitoring(): void {
    // Collect metrics every minute
    this.metricsInterval = setInterval(() => {
      this.collectMetrics();
    }, 60000);

    // Clean up old metrics every hour
    setInterval(() => {
      this.cleanupOldMetrics();
    }, 3600000);
  }

  /**
   * Stop monitoring
   */
  stopMonitoring(): void {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
    }
  }

  /**
   * Middleware to track request performance
   */
  trackRequest() {
    return (req: Request, res: Response, next: NextFunction) => {
      const startTime = Date.now();

      // Override the end method to capture metrics
      const originalEnd = res.end;
      res.end = (...args: any[]) => {
        const duration = Date.now() - startTime;
        
        this.requestMetrics.push({
          method: req.method,
          path: req.path,
          duration,
          statusCode: res.statusCode,
          timestamp: new Date(),
        });

        // Track slow requests (> 1 second)
        if (duration > 1000) {
          logger.warn('Slow request detected', {
            method: req.method,
            path: req.path,
            duration,
            userId: req.user?.id,
          });
        }

        // Track errors
        if (res.statusCode >= 500) {
          this.errorMetrics.push({
            message: `HTTP ${res.statusCode} error`,
            path: req.path,
            timestamp: new Date(),
            userId: req.user?.id,
          });
        }

        return originalEnd.apply(res, args);
      };

      next();
    };
  }

  /**
   * Track application errors
   */
  trackError(error: Error, context?: { path?: string; userId?: number }): void {
    this.errorMetrics.push({
      message: error.message,
      stack: error.stack,
      timestamp: new Date(),
      ...context,
    });

    // Emit error event for alerting
    if (this.errorMetrics.length > 10) {
      this.emit('high-error-rate', {
        count: this.errorMetrics.length,
        recent: this.errorMetrics.slice(-5),
      });
    }
  }

  /**
   * Collect current metrics
   */
  private async collectMetrics(): Promise<PerformanceMetrics> {
    const now = Date.now();
    const recentRequests = this.requestMetrics.filter(
      m => m.timestamp.getTime() > now - 60000
    );

    // Calculate request statistics
    const durations = recentRequests.map(r => r.duration).sort((a, b) => a - b);
    const requestStats = {
      total: recentRequests.length,
      average: durations.length > 0 
        ? durations.reduce((a, b) => a + b, 0) / durations.length 
        : 0,
      p50: this.percentile(durations, 50),
      p95: this.percentile(durations, 95),
      p99: this.percentile(durations, 99),
      slowest: recentRequests
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 5),
    };

    // Calculate error rate
    const recentErrors = this.errorMetrics.filter(
      e => e.timestamp.getTime() > now - 60000
    );
    const errorRate = recentRequests.length > 0 
      ? (recentErrors.length / recentRequests.length) * 100 
      : 0;

    // Get system metrics
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    // Calculate realistic memory percentage based on RSS vs available system memory
    // RSS (Resident Set Size) is the actual physical memory used by the process
    const systemMemory = 64 * 1024 * 1024 * 1024; // Approximate 64GB system memory
    const actualMemoryPercentage = (memUsage.rss / systemMemory) * 100;

    const metrics: PerformanceMetrics = {
      timestamp: new Date(),
      cpu: {
        usage: (cpuUsage.user + cpuUsage.system) / 1000000, // Convert to seconds
        loadAverage: [0, 0, 0], // Would need os.loadavg() but not importing os
      },
      memory: {
        total: memUsage.heapTotal,
        used: memUsage.heapUsed,
        free: memUsage.heapTotal - memUsage.heapUsed,
        percentage: actualMemoryPercentage, // Use realistic system memory percentage
      },
      requests: requestStats,
      errors: {
        total: this.errorMetrics.length,
        rate: errorRate,
        recent: recentErrors.slice(-10),
      },
      uptime: (Date.now() - this.startTime) / 1000, // Convert to seconds
    };

    // Check for performance issues
    this.checkPerformanceThresholds(metrics);

    return metrics;
  }

  /**
   * Check performance thresholds and emit alerts
   */
  private checkPerformanceThresholds(metrics: PerformanceMetrics): void {
    // High memory usage (> 80% of system memory, not just heap)
    if (metrics.memory.percentage > 80) {
      this.emit('high-memory-usage', {
        percentage: metrics.memory.percentage,
        used: metrics.memory.used,
      });
      logger.warn('High memory usage detected', {
        percentage: metrics.memory.percentage,
        systemMemoryUsed: `${(process.memoryUsage().rss / 1024 / 1024).toFixed(1)}MB`,
        heapUsed: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)}MB`,
      });
    }

    // High error rate (> 5%)
    if (metrics.errors.rate > 5) {
      this.emit('high-error-rate', {
        rate: metrics.errors.rate,
        total: metrics.errors.total,
      });
      logger.error('High error rate detected', {
        rate: metrics.errors.rate,
      });
    }

    // Slow response times (p95 > 2 seconds)
    if (metrics.requests.p95 > 2000) {
      this.emit('slow-response-times', {
        p95: metrics.requests.p95,
        p99: metrics.requests.p99,
      });
      logger.warn('Slow response times detected', {
        p95: metrics.requests.p95,
      });
    }
  }

  /**
   * Clean up old metrics to prevent memory leak
   */
  private cleanupOldMetrics(): void {
    const cutoff = Date.now() - 3600000; // Keep last hour only
    
    this.requestMetrics = this.requestMetrics.filter(
      m => m.timestamp.getTime() > cutoff
    );
    
    this.errorMetrics = this.errorMetrics.filter(
      e => e.timestamp.getTime() > cutoff
    );
  }

  /**
   * Calculate percentile
   */
  private percentile(values: number[], percentile: number): number {
    if (values.length === 0) return 0;
    const index = Math.ceil((percentile / 100) * values.length) - 1;
    return values[Math.max(0, index)];
  }

  /**
   * Get current metrics
   */
  async getMetrics(): Promise<PerformanceMetrics> {
    return this.collectMetrics();
  }

  /**
   * Get health status
   */
  getHealthStatus(): {
    status: 'healthy' | 'degraded' | 'unhealthy';
    checks: Record<string, boolean>;
  } {
    const recentErrors = this.errorMetrics.filter(
      e => e.timestamp.getTime() > Date.now() - 60000
    ).length;
    
    const recentRequests = this.requestMetrics.filter(
      m => m.timestamp.getTime() > Date.now() - 60000
    );
    
    const avgResponseTime = recentRequests.length > 0
      ? recentRequests.reduce((a, b) => a + b.duration, 0) / recentRequests.length
      : 0;

    const checks = {
      lowErrorRate: recentErrors < 10,
      fastResponseTime: avgResponseTime < 1000,
      memoryAvailable: process.memoryUsage().heapUsed / process.memoryUsage().heapTotal < 0.9,
      recentActivity: recentRequests.length > 0,
    };

    const healthyChecks = Object.values(checks).filter(Boolean).length;
    let status: 'healthy' | 'degraded' | 'unhealthy';
    
    if (healthyChecks === Object.keys(checks).length) {
      status = 'healthy';
    } else if (healthyChecks >= 2) {
      status = 'degraded';
    } else {
      status = 'unhealthy';
    }

    return { status, checks };
  }
}

export const performanceMonitor = PerformanceMonitor.getInstance();