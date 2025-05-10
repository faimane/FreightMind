/**
 * Test script for customer integration functionality
 * 
 * This script will:
 * 1. Create a test customer from an external system
 * 2. Update the customer
 * 3. Find the customer by externalId
 * 4. Verify all operations work correctly
 */

import pg from 'pg';
import { promisify } from 'util';

const { Pool } = pg;

// Connect to the database
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Use the query method directly (it returns promises in new Node.js versions)
const query = async (text, params) => {
  return await pool.query(text, params);
};

async function testCustomerIntegration() {
  try {
    console.log('Starting customer integration test...');
    
    // 1. Create a test integration system if needed
    console.log('Setting up test integration system...');
    let integrationSystem;
    
    // Check if the system already exists
    const systemResult = await query(
      "SELECT * FROM integration_systems WHERE name = 'TestCRM'"
    );
    
    if (systemResult.rows.length === 0) {
      // Create a new system
      const newSystem = await query(
        "INSERT INTO integration_systems (name, type, description, created_at, updated_at) VALUES ($1, $2, $3, NOW(), NOW()) RETURNING *",
        ['TestCRM', 'crm', 'Test CRM system for integration testing']
      );
      integrationSystem = newSystem.rows[0];
      console.log('Created test integration system:', integrationSystem);
    } else {
      integrationSystem = systemResult.rows[0];
      console.log('Using existing integration system:', integrationSystem);
    }
    
    // 2. Create a test customer with external ID
    console.log('Creating test customer...');
    
    // Generate a unique external ID and email
    const timestamp = Date.now();
    const externalId = `ext-${timestamp}`;
    const email = `test-${timestamp}@example.com`;
    
    // Create the user first
    const userResult = await query(
      "INSERT INTO users (username, password, email, full_name, role, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) RETURNING *",
      [email, 'password123', email, 'Test Customer', 'user']
    );
    
    const user = userResult.rows[0];
    console.log('Created user:', user);
    
    // Create the external customer mapping
    await query(
      "INSERT INTO external_customers (external_id, system_id, user_id, data, synced, last_synced_at, created_at, updated_at) VALUES ($1, $2, $3, $4, true, NOW(), NOW(), NOW())",
      [
        externalId, 
        integrationSystem.id, 
        user.id, 
        JSON.stringify({
          name: 'Test Customer',
          email: email,
          company: 'Test Company',
          phone: '555-123-4567',
          address: '123 Test St'
        })
      ]
    );
    
    console.log('Created external customer mapping with externalId:', externalId);
    
    // 3. Find the customer by external ID
    console.log('Finding customer by externalId...');
    
    // First, get the external customer mapping
    const externalCustomerResult = await query(
      "SELECT * FROM external_customers WHERE external_id = $1",
      [externalId]
    );
    
    if (externalCustomerResult.rows.length === 0) {
      throw new Error('External customer mapping not found');
    }
    
    const externalCustomer = externalCustomerResult.rows[0];
    console.log('Found external customer mapping:', externalCustomer);
    
    // Get the associated user
    const userByIdResult = await query(
      "SELECT * FROM users WHERE id = $1",
      [externalCustomer.user_id]
    );
    
    if (userByIdResult.rows.length === 0) {
      throw new Error('User not found');
    }
    
    const foundUser = userByIdResult.rows[0];
    console.log('Found user:', foundUser);
    
    // 4. Update the customer
    console.log('Updating customer...');
    
    // Update the user
    await query(
      "UPDATE users SET full_name = $1, updated_at = NOW() WHERE id = $2",
      ['Updated Test Customer', foundUser.id]
    );
    
    // Update the external customer data
    await query(
      "UPDATE external_customers SET data = $1, last_synced_at = NOW(), updated_at = NOW() WHERE id = $2",
      [
        JSON.stringify({
          name: 'Updated Test Customer',
          email: email,
          company: 'Updated Test Company',
          phone: '555-987-6543',
          address: '456 Updated St'
        }),
        externalCustomer.id
      ]
    );
    
    console.log('Customer updated successfully');
    
    // 5. Verify the update
    const updatedUserResult = await query(
      "SELECT * FROM users WHERE id = $1",
      [foundUser.id]
    );
    
    const updatedExternalCustomerResult = await query(
      "SELECT * FROM external_customers WHERE id = $1",
      [externalCustomer.id]
    );
    
    console.log('Updated user:', updatedUserResult.rows[0]);
    console.log('Updated external customer:', updatedExternalCustomerResult.rows[0]);
    
    console.log('Integration test completed successfully');
    
  } catch (error) {
    console.error('Integration test failed:', error);
  } finally {
    // Close the database connection
    pool.end();
  }
}

// Run the test
testCustomerIntegration();