const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const path = require('path');
const winston = require('winston');
const Joi = require('joi');
const rateLimit = require('express-rate-limit');
const fs = require('fs').promises;

// Load environment variables
dotenv.config();

// Import email queue and services
const { emailQueue, addEmailToQueue } = require('./queues/emailQueue');
const { logger } = require('./utils/logger');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Email suppression list (in-memory - replace with database in production)
const suppressionList = new Map();

// Rate limiting configurations
const verifyEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 verification emails per 15 minutes per IP
  message: {
    error: 'Too many verification email requests. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const shipmentProposalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 proposal emails per 15 minutes per IP
  message: {
    error: 'Too many shipment proposal requests. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes per IP
  message: {
    error: 'Too many requests. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Helper function to check suppression list
function isEmailSuppressed(email) {
  return suppressionList.has(email.toLowerCase());
}

// Helper function to add email to suppression list
function suppressEmail(email, reason, timestamp = new Date()) {
  suppressionList.set(email.toLowerCase(), {
    reason,
    timestamp,
    source: 'sns_notification'
  });
  logger.warn(`Email suppressed: ${email}`, { reason, timestamp });
}

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? 
    ['https://yourdomain.com'] : 
    ['http://localhost:3000', 'http://localhost:5000'],
  credentials: true
}));

// Body parser middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Apply general rate limiting to all routes
app.use(generalLimiter);

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  next();
});

// Validation schemas
const verifyEmailSchema = Joi.object({
  email: Joi.string().email().required(),
  firstName: Joi.string().min(1).max(100).required(),
  lastName: Joi.string().min(1).max(100).required(),
  verificationCode: Joi.string().min(6).max(10).required(),
  verificationUrl: Joi.string().uri().required()
});

const shipmentProposalSchema = Joi.object({
  customerEmail: Joi.string().email().required(),
  customerName: Joi.string().min(1).max(100).required(),
  proposalId: Joi.string().required(),
  shipmentDetails: Joi.object({
    origin: Joi.string().required(),
    destination: Joi.string().required(),
    shipmentType: Joi.string().required(),
    estimatedPrice: Joi.number().positive().required(),
    estimatedDeliveryDate: Joi.string().required(),
    weight: Joi.number().positive().optional(),
    dimensions: Joi.string().optional()
  }).required(),
  carrierInfo: Joi.object({
    name: Joi.string().required(),
    contactEmail: Joi.string().email().required(),
    contactPhone: Joi.string().optional()
  }).required(),
  proposalExpiresAt: Joi.string().required(),
  acceptUrl: Joi.string().uri().required(),
  declineUrl: Joi.string().uri().required()
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'FreightMind Email Service',
    version: '1.0.0'
  });
});

// Email verification endpoint
app.post('/email/verify', verifyEmailLimiter, async (req, res) => {
  try {
    // Validate request body
    const { error, value } = verifyEmailSchema.validate(req.body);
    if (error) {
      logger.warn('Invalid verify email request', { error: error.details });
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: error.details
      });
    }

    // Check if email is suppressed
    if (isEmailSuppressed(value.email)) {
      logger.warn(`Attempted to send email to suppressed address: ${value.email}`);
      return res.status(400).json({
        success: false,
        error: 'Cannot send email to this address',
        code: 'EMAIL_SUPPRESSED'
      });
    }

    // Add email to queue
    const job = await addEmailToQueue('verify-email', {
      type: 'verify-email',
      recipient: value.email,
      templateData: {
        firstName: value.firstName,
        lastName: value.lastName,
        verificationCode: value.verificationCode,
        verificationUrl: value.verificationUrl,
        currentYear: new Date().getFullYear()
      }
    });

    logger.info('Email verification queued', {
      jobId: job.id,
      recipient: value.email,
      firstName: value.firstName
    });

    res.json({
      success: true,
      message: 'Email verification queued successfully',
      jobId: job.id
    });

  } catch (error) {
    logger.error('Error processing verify email request', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Shipment proposal email endpoint
app.post('/email/shipment-proposal', shipmentProposalLimiter, async (req, res) => {
  try {
    // Validate request body
    const { error, value } = shipmentProposalSchema.validate(req.body);
    if (error) {
      logger.warn('Invalid shipment proposal email request', { error: error.details });
      return res.status(400).json({
        success: false,
        error: 'Invalid request data',
        details: error.details
      });
    }

    // Add email to queue
    const job = await addEmailToQueue('shipment-proposal', {
      type: 'shipment-proposal',
      recipient: value.customerEmail,
      templateData: {
        customerName: value.customerName,
        proposalId: value.proposalId,
        shipmentDetails: value.shipmentDetails,
        carrierInfo: value.carrierInfo,
        proposalExpiresAt: value.proposalExpiresAt,
        acceptUrl: value.acceptUrl,
        declineUrl: value.declineUrl,
        currentYear: new Date().getFullYear()
      }
    });

    logger.info('Shipment proposal email queued', {
      jobId: job.id,
      recipient: value.customerEmail,
      proposalId: value.proposalId
    });

    res.json({
      success: true,
      message: 'Shipment proposal email queued successfully',
      jobId: job.id
    });

  } catch (error) {
    logger.error('Error processing shipment proposal email request', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Queue status endpoint
app.get('/email/queue/status', async (req, res) => {
  try {
    const waiting = await emailQueue.getWaiting();
    const active = await emailQueue.getActive();
    const completed = await emailQueue.getCompleted();
    const failed = await emailQueue.getFailed();

    res.json({
      success: true,
      queueStatus: {
        waiting: waiting.length,
        active: active.length,
        completed: completed.length,
        failed: failed.length
      }
    });
  } catch (error) {
    logger.error('Error getting queue status', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Job status endpoint
app.get('/email/job/:jobId/status', async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await emailQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }

    res.json({
      success: true,
      job: {
        id: job.id,
        name: job.name,
        data: job.data,
        progress: job.progress(),
        state: await job.getState(),
        createdAt: job.timestamp,
        processedOn: job.processedOn,
        finishedOn: job.finishedOn,
        failedReason: job.failedReason
      }
    });
  } catch (error) {
    logger.error('Error getting job status', { error: error.message });
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`FreightMind Email Service started on port ${PORT}`, {
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully');
  await emailQueue.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully');
  await emailQueue.close();
  process.exit(0);
});

module.exports = app;