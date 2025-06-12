const { Queue } = require('bullmq');
const Redis = require('ioredis');
const dotenv = require('dotenv');
const { logger } = require('../utils/logger');

dotenv.config();

// Redis connection configuration
const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 3,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  lazyConnect: true
});

// Handle Redis connection events
redisConnection.on('connect', () => {
  logger.info('Redis connected successfully');
});

redisConnection.on('error', (error) => {
  logger.error('Redis connection error', { error: error.message });
});

redisConnection.on('close', () => {
  logger.warn('Redis connection closed');
});

// Create email queue
const emailQueue = new Queue(process.env.EMAIL_QUEUE_NAME || 'email-queue', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: parseInt(process.env.MAX_RETRY_ATTEMPTS) || 5, // 5 retries max as requested
    backoff: {
      type: 'exponential',
      delay: 2000, // 2s, 4s, 8s, 16s, 32s progression
    },
    removeOnComplete: 100, // Keep last 100 completed jobs
    removeOnFail: 50,      // Keep last 50 failed jobs
  },
});

// Queue event handlers
emailQueue.on('completed', (job) => {
  logger.info('Email job completed', {
    jobId: job.id,
    type: job.data.type,
    recipient: job.data.recipient,
    duration: job.finishedOn - job.processedOn
  });
});

emailQueue.on('failed', (job, error) => {
  logger.error('Email job failed', {
    jobId: job.id,
    type: job.data.type,
    recipient: job.data.recipient,
    error: error.message,
    attempts: job.attemptsMade
  });
});

emailQueue.on('stalled', (jobId) => {
  logger.warn('Email job stalled', { jobId });
});

// Function to add email to queue
async function addEmailToQueue(emailType, emailData, options = {}) {
  try {
    const job = await emailQueue.add(emailType, emailData, {
      priority: options.priority || 0,
      delay: options.delay || 0,
      ...options
    });

    logger.info('Email added to queue', {
      jobId: job.id,
      type: emailType,
      recipient: emailData.recipient
    });

    return job;
  } catch (error) {
    logger.error('Failed to add email to queue', {
      error: error.message,
      type: emailType,
      recipient: emailData.recipient
    });
    throw error;
  }
}

// Function to get queue statistics
async function getQueueStats() {
  try {
    const [waiting, active, completed, failed] = await Promise.all([
      emailQueue.getWaiting(),
      emailQueue.getActive(),
      emailQueue.getCompleted(),
      emailQueue.getFailed()
    ]);

    return {
      waiting: waiting.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      total: waiting.length + active.length + completed.length + failed.length
    };
  } catch (error) {
    logger.error('Failed to get queue stats', { error: error.message });
    throw error;
  }
}

module.exports = {
  emailQueue,
  addEmailToQueue,
  getQueueStats,
  redisConnection
};