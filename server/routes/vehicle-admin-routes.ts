import { Request, Response } from "express";
import { db } from "../../db";
import { eq } from "drizzle-orm";
import { users } from "../../shared/schema";

// Get all admin users for vehicle assignment
export async function getVehicleAdminUsers(req: Request, res: Response) {
  try {
    const adminUsers = await db.query.users.findMany({
      where: eq(users.role, "admin"),
      columns: {
        id: true,
        username: true,
        fullName: true,
        email: true,
      },
    });

    return res.status(200).json(adminUsers);
  } catch (error) {
    console.error("Error fetching admin users:", error);
    return res.status(500).json({ error: "Failed to fetch admin users" });
  }
}