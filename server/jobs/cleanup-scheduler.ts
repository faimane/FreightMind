
/**
 * Scheduled cleanup jobs for data retention
 */

import cron from 'node-cron';
import { cleanupOldLocationData } from '../services/data-cleanup-service';
import { logger } from '../middleware/logger';

/**
 * Start scheduled cleanup jobs
 */
export function startCleanupScheduler(): void {
  // Run cleanup daily at 2 AM
  cron.schedule('0 2 * * *', async () => {
    logger.info('Starting scheduled data cleanup');
    await cleanupOldLocationData();
  });

  logger.info('Cleanup scheduler started - runs daily at 2 AM');
}
