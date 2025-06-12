/**
 * FreightMind Email Service Integration Example
 * 
 * This file demonstrates how to integrate the FreightMind Email Service
 * with your main application for sending verification emails and shipment proposals.
 */

const axios = require('axios');

// Email service configuration
const EMAIL_SERVICE_URL = process.env.EMAIL_SERVICE_URL || 'http://localhost:3001';

class FreightMindEmailClient {
  constructor(baseURL = EMAIL_SERVICE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Send account verification email
   * @param {Object} params - Verification email parameters
   * @param {string} params.email - User's email address
   * @param {string} params.firstName - User's first name
   * @param {string} params.lastName - User's last name
   * @param {string} params.verificationCode - Verification code
   * @param {string} params.verificationUrl - Verification URL
   * @returns {Promise<Object>} Email job response
   */
  async sendVerificationEmail({ email, firstName, lastName, verificationCode, verificationUrl }) {
    try {
      const response = await this.client.post('/email/verify', {
        email,
        firstName,
        lastName,
        verificationCode,
        verificationUrl
      });
      
      console.log(`Verification email queued for ${email}, Job ID: ${response.data.jobId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to send verification email:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send shipment proposal email
   * @param {Object} params - Shipment proposal parameters
   * @returns {Promise<Object>} Email job response
   */
  async sendShipmentProposal({
    customerEmail,
    customerName,
    proposalId,
    shipmentDetails,
    carrierInfo,
    proposalExpiresAt,
    acceptUrl,
    declineUrl
  }) {
    try {
      const response = await this.client.post('/email/shipment-proposal', {
        customerEmail,
        customerName,
        proposalId,
        shipmentDetails,
        carrierInfo,
        proposalExpiresAt,
        acceptUrl,
        declineUrl
      });
      
      console.log(`Shipment proposal email queued for ${customerEmail}, Job ID: ${response.data.jobId}`);
      return response.data;
    } catch (error) {
      console.error('Failed to send shipment proposal:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Check email service health
   * @returns {Promise<Object>} Health status
   */
  async checkHealth() {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      console.error('Email service health check failed:', error.message);
      throw error;
    }
  }

  /**
   * Get queue status
   * @returns {Promise<Object>} Queue statistics
   */
  async getQueueStatus() {
    try {
      const response = await this.client.get('/email/queue/status');
      return response.data;
    } catch (error) {
      console.error('Failed to get queue status:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Check job status
   * @param {string} jobId - Email job ID
   * @returns {Promise<Object>} Job status
   */
  async getJobStatus(jobId) {
    try {
      const response = await this.client.get(`/email/job/${jobId}/status`);
      return response.data;
    } catch (error) {
      console.error('Failed to get job status:', error.response?.data || error.message);
      throw error;
    }
  }
}

// Usage examples for FreightMind main application integration

/**
 * Example: User registration with email verification
 */
async function handleUserRegistration(userData) {
  const emailClient = new FreightMindEmailClient();
  
  try {
    // Generate verification code and URL
    const verificationCode = Math.random().toString(36).substr(2, 8).toUpperCase();
    const verificationUrl = `${process.env.FRONTEND_URL}/verify?token=${generateVerificationToken(userData.email)}`;
    
    // Send verification email
    const result = await emailClient.sendVerificationEmail({
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      verificationCode,
      verificationUrl
    });
    
    console.log('User registration email sent successfully:', result);
    return result;
  } catch (error) {
    console.error('User registration email failed:', error);
    throw error;
  }
}

/**
 * Example: Shipment proposal notification
 */
async function handleShipmentProposal(proposalData) {
  const emailClient = new FreightMindEmailClient();
  
  try {
    const result = await emailClient.sendShipmentProposal({
      customerEmail: proposalData.customer.email,
      customerName: proposalData.customer.name,
      proposalId: proposalData.id,
      shipmentDetails: {
        origin: proposalData.shipment.origin,
        destination: proposalData.shipment.destination,
        shipmentType: proposalData.shipment.type,
        estimatedPrice: proposalData.pricing.amount,
        estimatedDeliveryDate: proposalData.delivery.estimatedDate,
        weight: proposalData.shipment.weight,
        dimensions: proposalData.shipment.dimensions
      },
      carrierInfo: {
        name: proposalData.carrier.name,
        contactEmail: proposalData.carrier.email,
        contactPhone: proposalData.carrier.phone
      },
      proposalExpiresAt: proposalData.expiresAt,
      acceptUrl: `${process.env.FRONTEND_URL}/proposals/${proposalData.id}/accept`,
      declineUrl: `${process.env.FRONTEND_URL}/proposals/${proposalData.id}/decline`
    });
    
    console.log('Shipment proposal email sent successfully:', result);
    return result;
  } catch (error) {
    console.error('Shipment proposal email failed:', error);
    throw error;
  }
}

/**
 * Example: Express.js middleware for FreightMind app
 */
function createEmailMiddleware() {
  const emailClient = new FreightMindEmailClient();
  
  return {
    // Middleware to send verification emails
    sendVerification: async (req, res, next) => {
      try {
        const { user } = req.body;
        const result = await handleUserRegistration(user);
        req.emailResult = result;
        next();
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to send verification email',
          details: error.message
        });
      }
    },
    
    // Middleware to send shipment proposals
    sendProposal: async (req, res, next) => {
      try {
        const { proposal } = req.body;
        const result = await handleShipmentProposal(proposal);
        req.emailResult = result;
        next();
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to send proposal email',
          details: error.message
        });
      }
    }
  };
}

/**
 * Example: Integration with FreightMind booking system
 */
async function integrateWithBookingSystem() {
  const emailClient = new FreightMindEmailClient();
  
  // Check if email service is healthy before proceeding
  try {
    const health = await emailClient.checkHealth();
    console.log('Email service is healthy:', health);
  } catch (error) {
    console.error('Email service is not available');
    return false;
  }
  
  // Monitor queue status
  setInterval(async () => {
    try {
      const queueStatus = await emailClient.getQueueStatus();
      console.log('Queue Status:', queueStatus.queueStatus);
      
      // Alert if queue is backing up
      if (queueStatus.queueStatus.failed > 10) {
        console.warn('High number of failed email jobs detected!');
      }
    } catch (error) {
      console.error('Failed to check queue status:', error.message);
    }
  }, 60000); // Check every minute
  
  return true;
}

// Helper function to generate verification tokens (implement according to your security requirements)
function generateVerificationToken(email) {
  // This is a simplified example - use proper JWT or secure token generation
  return Buffer.from(`${email}:${Date.now()}`).toString('base64');
}

// Export for use in FreightMind application
module.exports = {
  FreightMindEmailClient,
  handleUserRegistration,
  handleShipmentProposal,
  createEmailMiddleware,
  integrateWithBookingSystem
};

// Example usage if running this file directly
if (require.main === module) {
  async function runExample() {
    console.log('FreightMind Email Service Integration Example');
    
    const emailClient = new FreightMindEmailClient();
    
    // Test health check
    try {
      const health = await emailClient.checkHealth();
      console.log('✅ Email service health:', health);
    } catch (error) {
      console.log('❌ Email service not available:', error.message);
      return;
    }
    
    // Example verification email
    try {
      const verificationResult = await emailClient.sendVerificationEmail({
        email: 'test.user@example.com',
        firstName: 'Test',
        lastName: 'User',
        verificationCode: 'ABC123',
        verificationUrl: 'https://freightmind.com/verify?token=example'
      });
      console.log('✅ Verification email sent:', verificationResult);
    } catch (error) {
      console.log('❌ Verification email failed:', error.message);
    }
    
    // Example shipment proposal
    try {
      const proposalResult = await emailClient.sendShipmentProposal({
        customerEmail: 'customer@example.com',
        customerName: 'Jane Smith',
        proposalId: 'PROP-2024-001',
        shipmentDetails: {
          origin: 'New York, NY',
          destination: 'Los Angeles, CA',
          shipmentType: 'Standard',
          estimatedPrice: 1250,
          estimatedDeliveryDate: '2024-01-15',
          weight: 500,
          dimensions: '100x80x60 cm'
        },
        carrierInfo: {
          name: 'Express Logistics Co.',
          contactEmail: 'carrier@example.com',
          contactPhone: '+1-555-0123'
        },
        proposalExpiresAt: '2024-01-10 23:59:59',
        acceptUrl: 'https://freightmind.com/proposals/accept/PROP-2024-001',
        declineUrl: 'https://freightmind.com/proposals/decline/PROP-2024-001'
      });
      console.log('✅ Shipment proposal sent:', proposalResult);
    } catch (error) {
      console.log('❌ Shipment proposal failed:', error.message);
    }
  }
  
  runExample().catch(console.error);
}