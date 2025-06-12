const { Worker } = require('bullmq');
const { SESv2Client, SendEmailCommand } = require('@aws-sdk/client-sesv2');
const ejs = require('ejs');
const path = require('path');
const fs = require('fs').promises;
const dotenv = require('dotenv');
const { logger } = require('../utils/logger');
const { redisConnection } = require('../queues/emailQueue');

dotenv.config();

// Initialize AWS SES v2 client
const sesClient = new SESv2Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Email templates cache
const templateCache = new Map();

// Load and cache email template
async function loadTemplate(templateName) {
  if (templateCache.has(templateName)) {
    return templateCache.get(templateName);
  }

  try {
    const templatePath = path.join(__dirname, '..', 'templates', `${templateName}.ejs`);
    const template = await fs.readFile(templatePath, 'utf8');
    templateCache.set(templateName, template);
    return template;
  } catch (error) {
    logger.error('Failed to load email template', {
      templateName,
      error: error.message
    });
    throw new Error(`Template ${templateName} not found`);
  }
}

// Render email template with data
async function renderTemplate(templateName, data) {
  try {
    const template = await loadTemplate(templateName);
    return ejs.render(template, data);
  } catch (error) {
    logger.error('Failed to render email template', {
      templateName,
      error: error.message
    });
    throw error;
  }
}

// Send email using AWS SES v2
async function sendEmail(recipient, subject, htmlContent, textContent = null) {
  try {
    const params = {
      FromEmailAddress: `${process.env.EMAIL_FROM_NAME || 'FreightMind'} <${process.env.EMAIL_FROM_ADDRESS}>`,
      Destination: {
        ToAddresses: [recipient],
      },
      Content: {
        Simple: {
          Subject: {
            Data: subject,
            Charset: 'UTF-8',
          },
          Body: {
            Html: {
              Data: htmlContent,
              Charset: 'UTF-8',
            },
            ...(textContent && {
              Text: {
                Data: textContent,
                Charset: 'UTF-8',
              },
            }),
          },
        },
      },
    };

    const command = new SendEmailCommand(params);
    const result = await sesClient.send(command);

    logger.info('Email sent successfully', {
      recipient,
      subject,
      messageId: result.MessageId
    });

    return result;
  } catch (error) {
    logger.error('Failed to send email', {
      recipient,
      subject,
      error: error.message
    });
    throw error;
  }
}

// Process email verification job
async function processVerifyEmail(job) {
  const { recipient, templateData } = job.data;
  
  try {
    const htmlContent = await renderTemplate('verify-email', templateData);
    const subject = 'Verify Your FreightMind Account';

    await sendEmail(recipient, subject, htmlContent);

    // Log email activity
    await logEmailActivity({
      type: 'verify-email',
      recipient,
      subject,
      status: 'sent',
      jobId: job.id,
      timestamp: new Date().toISOString()
    });

    return { success: true, recipient, subject };
  } catch (error) {
    await logEmailActivity({
      type: 'verify-email',
      recipient,
      subject: 'Verify Your FreightMind Account',
      status: 'failed',
      error: error.message,
      jobId: job.id,
      timestamp: new Date().toISOString()
    });
    throw error;
  }
}

// Process shipment proposal email job
async function processShipmentProposal(job) {
  const { recipient, templateData } = job.data;
  
  try {
    const htmlContent = await renderTemplate('shipment-proposal', templateData);
    const subject = `New Shipment Proposal - ${templateData.proposalId}`;

    await sendEmail(recipient, subject, htmlContent);

    // Log email activity
    await logEmailActivity({
      type: 'shipment-proposal',
      recipient,
      subject,
      status: 'sent',
      jobId: job.id,
      proposalId: templateData.proposalId,
      timestamp: new Date().toISOString()
    });

    return { success: true, recipient, subject, proposalId: templateData.proposalId };
  } catch (error) {
    await logEmailActivity({
      type: 'shipment-proposal',
      recipient,
      subject: `New Shipment Proposal - ${templateData.proposalId}`,
      status: 'failed',
      error: error.message,
      jobId: job.id,
      proposalId: templateData.proposalId,
      timestamp: new Date().toISOString()
    });
    throw error;
  }
}

// Log email activity to file and console
async function logEmailActivity(activity) {
  try {
    const logEntry = JSON.stringify(activity) + '\n';
    const logPath = path.join(__dirname, '..', 'logs', 'email.log');
    
    // Ensure logs directory exists
    await fs.mkdir(path.dirname(logPath), { recursive: true });
    
    // Append to log file
    await fs.appendFile(logPath, logEntry);
    
    // Also log to console via winston
    logger.info('Email activity logged', activity);
  } catch (error) {
    logger.error('Failed to log email activity', { error: error.message });
  }
}

// Create email worker
const emailWorker = new Worker(
  process.env.EMAIL_QUEUE_NAME || 'email-queue',
  async (job) => {
    logger.info('Processing email job', {
      jobId: job.id,
      type: job.name,
      recipient: job.data.recipient
    });

    try {
      // Log retry attempts for monitoring
      if (job.attemptsMade > 0) {
        logger.warn('Email job retry attempt', {
          jobId: job.id,
          type: job.name,
          recipient: job.data.recipient,
          attemptsMade: job.attemptsMade,
          maxAttempts: job.opts.attempts,
          nextRetryDelay: Math.pow(2, job.attemptsMade) * 2000 // Exponential backoff calculation
        });
      }

      let result;
      
      switch (job.name) {
        case 'verify-email':
          result = await processVerifyEmail(job);
          break;
        case 'shipment-proposal':
          result = await processShipmentProposal(job);
          break;
        default:
          throw new Error(`Unknown email job type: ${job.name}`);
      }

      job.updateProgress(100);
      return result;
    } catch (error) {
      logger.error('Email job processing failed', {
        jobId: job.id,
        type: job.name,
        error: error.message
      });
      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: 5, // Process up to 5 emails concurrently
    limiter: {
      max: parseInt(process.env.EMAIL_RATE_LIMIT) || 100, // Max emails per duration
      duration: 60000, // 1 minute
    },
  }
);

// Worker event handlers
emailWorker.on('completed', (job, result) => {
  logger.info('Email worker completed job', {
    jobId: job.id,
    type: job.name,
    result
  });
});

emailWorker.on('failed', (job, error) => {
  logger.error('Email worker failed job', {
    jobId: job?.id,
    type: job?.name,
    error: error.message
  });
});

emailWorker.on('error', (error) => {
  logger.error('Email worker error', { error: error.message });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down email worker gracefully');
  await emailWorker.close();
  await redisConnection.quit();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down email worker gracefully');
  await emailWorker.close();
  await redisConnection.quit();
  process.exit(0);
});

logger.info('Email worker started', {
  queueName: process.env.EMAIL_QUEUE_NAME || 'email-queue',
  concurrency: 5,
  rateLimit: parseInt(process.env.EMAIL_RATE_LIMIT) || 100
});

module.exports = emailWorker;