import type { Request, Response, NextFunction } from "express";
import { requireAuth } from '@clerk/express';
import { db } from "../db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface AuthRequest extends Request {
  user?: { userId: string; role: string };
  auth?: any; // injected by clerk
}

// Middleware pour protéger les routes, vérifie le token Clerk et injecte req.user
export const authenticate = [
  requireAuth(),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const clerkId = req.auth.userId;
      
      const existingUser = await db.query.users.findFirst({
        where: eq(users.id, clerkId),
      });

      // Populate req.user for backward compatibility with existing routes
      req.user = { userId: clerkId, role: existingUser?.role || "USER" };
      next();
    } catch (error) {
      console.error("Auth middleware error:", error);
      next(error);
    }
  }
];

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }

  next();
}
