import { db } from "@db";
import { integrationSystems, syncLogs, integrationCredentials, externalShipments, externalCustomers } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

/**
 * Get all available integration systems
 */
export async function getIntegrationSystems() {
  try {
    return await db.query.integrationSystems.findMany({
      where: eq(integrationSystems.active, true),
      orderBy: (systems) => [
        desc(systems.name)
      ]
    });
  } catch (error) {
    console.error("Error fetching integration systems:", error);
    throw new Error("Failed to fetch integration systems");
  }
}

/**
 * Get integration system by ID
 */
export async function getIntegrationSystem(id: number) {
  try {
    return await db.query.integrationSystems.findFirst({
      where: eq(integrationSystems.id, id)
    });
  } catch (error) {
    console.error(`Error fetching integration system with ID ${id}:`, error);
    throw new Error("Failed to fetch integration system");
  }
}

/**
 * Get user's integration credentials
 */
export async function getUserIntegrationCredentials(userId: number) {
  try {
    return await db.query.integrationCredentials.findMany({
      where: eq(integrationCredentials.userId, userId),
      with: {
        system: true
      },
      orderBy: (credentials) => [
        desc(credentials.createdAt)
      ]
    });
  } catch (error) {
    console.error(`Error fetching integration credentials for user ${userId}:`, error);
    throw new Error("Failed to fetch integration credentials");
  }
}

/**
 * Get credential by ID
 */
export async function getIntegrationCredential(id: number, userId: number) {
  try {
    return await db.query.integrationCredentials.findFirst({
      where: and(
        eq(integrationCredentials.id, id),
        eq(integrationCredentials.userId, userId)
      ),
      with: {
        system: true
      }
    });
  } catch (error) {
    console.error(`Error fetching integration credential with ID ${id}:`, error);
    throw new Error("Failed to fetch integration credential");
  }
}

/**
 * Create a new integration credential
 */
export async function createIntegrationCredential(data: any) {
  try {
    const [credential] = await db.insert(integrationCredentials).values(data).returning();
    return credential;
  } catch (error) {
    console.error("Error creating integration credential:", error);
    throw new Error("Failed to create integration credential");
  }
}

/**
 * Update integration credential
 */
export async function updateIntegrationCredential(id: number, userId: number, data: any) {
  try {
    const [credential] = await db.update(integrationCredentials)
      .set({
        ...data,
        updatedAt: new Date()
      })
      .where(
        and(
          eq(integrationCredentials.id, id),
          eq(integrationCredentials.userId, userId)
        )
      )
      .returning();
    
    return credential;
  } catch (error) {
    console.error(`Error updating integration credential with ID ${id}:`, error);
    throw new Error("Failed to update integration credential");
  }
}

/**
 * Delete integration credential
 */
export async function deleteIntegrationCredential(id: number, userId: number) {
  try {
    await db.delete(integrationCredentials)
      .where(
        and(
          eq(integrationCredentials.id, id),
          eq(integrationCredentials.userId, userId)
        )
      );
    
    return true;
  } catch (error) {
    console.error(`Error deleting integration credential with ID ${id}:`, error);
    throw new Error("Failed to delete integration credential");
  }
}

/**
 * Log sync operation
 */
export async function createSyncLog(data: any) {
  try {
    const [log] = await db.insert(syncLogs).values(data).returning();
    return log;
  } catch (error) {
    console.error("Error creating sync log:", error);
    throw new Error("Failed to create sync log");
  }
}

/**
 * Get sync logs for credential
 */
export async function getSyncLogs(credentialId: number, userId: number, limit = 10) {
  try {
    const credential = await getIntegrationCredential(credentialId, userId);
    
    if (!credential) {
      throw new Error("Integration credential not found");
    }
    
    return await db.query.syncLogs.findMany({
      where: eq(syncLogs.credentialId, credentialId),
      orderBy: (logs) => [
        desc(logs.createdAt)
      ],
      limit
    });
  } catch (error) {
    console.error(`Error fetching sync logs for credential ${credentialId}:`, error);
    throw new Error("Failed to fetch sync logs");
  }
}

/**
 * Get external shipment data 
 */
export async function getExternalShipments(systemId: number, userId: number) {
  try {
    // First check if user has credentials for this system
    const credentials = await db.query.integrationCredentials.findFirst({
      where: and(
        eq(integrationCredentials.systemId, systemId),
        eq(integrationCredentials.userId, userId),
        eq(integrationCredentials.active, true)
      )
    });
    
    if (!credentials) {
      throw new Error("No active credentials found for this integration system");
    }
    
    // Now fetch the external shipments
    return await db.query.externalShipments.findMany({
      where: eq(externalShipments.systemId, systemId),
      with: {
        shipment: true
      }
    });
  } catch (error) {
    console.error(`Error fetching external shipments for system ${systemId}:`, error);
    throw new Error("Failed to fetch external shipments");
  }
}

/**
 * Create or update external shipment
 */
export async function upsertExternalShipment(data: any) {
  try {
    // Check if external shipment already exists
    const existingShipment = await db.query.externalShipments.findFirst({
      where: and(
        eq(externalShipments.externalId, data.externalId),
        eq(externalShipments.systemId, data.systemId)
      )
    });
    
    if (existingShipment) {
      // Update existing shipment
      const [shipment] = await db.update(externalShipments)
        .set({
          ...data,
          updatedAt: new Date()
        })
        .where(eq(externalShipments.id, existingShipment.id))
        .returning();
      
      return shipment;
    } else {
      // Create new shipment
      const [shipment] = await db.insert(externalShipments)
        .values(data)
        .returning();
      
      return shipment;
    }
  } catch (error) {
    console.error("Error upserting external shipment:", error);
    throw new Error("Failed to upsert external shipment");
  }
}