import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db } from "../db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";
import fs from "fs";

export interface AuthRequest extends Request {
  user?: { userId: string; role: string };
  auth?: any; // Injected by Clerk middleware
}

let jwtSecret = process.env.JWT_SECRET || "8f4a3e2b9c7d6e5f8a4b3c2d1e9f0a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b";
const secretPath = "/run/secrets/jwt_secret";
if (fs.existsSync(secretPath)) {
  jwtSecret = fs.readFileSync(secretPath, "utf8").trim();
}

import { getAuth } from "@clerk/express";

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    console.warn(`\n[AUTH] ----------------------------------------`);
    console.warn(`[AUTH] Authenticate triggered for: ${req.method} ${req.path}`);
    console.warn(`[AUTH] Authorization header present: ${!!authHeader}`);

    // 1. Check local JWT Authorization header
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      if (token && token !== "null" && token !== "undefined") {
        try {
          const decoded = jwt.verify(token, jwtSecret) as { userId: string; role: string };
          req.user = decoded;
          console.warn(`[AUTH] ✅ Successfully verified LOCAL JWT for user: ${req.user.userId}`);
          return next();
        } catch (jwtErr: any) {
          console.warn(`[AUTH] ⚠️ Local JWT verification failed: ${jwtErr.message}`);
          // Token couldn't be verified with local JWT, fallthrough to Clerk
        }
      } else {
        console.warn(`[AUTH] ⚠️ Token is empty or equals "null"/"undefined"`);
      }
    }

    // 2. Check Clerk using getAuth()
    let clerkAuth;
    try {
      clerkAuth = getAuth(req);
      console.warn(`[AUTH] Clerk getAuth() present: ${!!clerkAuth}`);
      if (clerkAuth) {
         console.warn(`[AUTH] Clerk getAuth().userId: ${clerkAuth.userId}`);
         console.warn(`[AUTH] Clerk getAuth() contents:`, JSON.stringify(clerkAuth));
      }
    } catch (e: any) {
      console.warn(`[AUTH] getAuth() threw an error: ${e.message}`);
    }

    if (clerkAuth && clerkAuth.userId) {
      const clerkId = clerkAuth.userId;
      const existingUser = await db.query.users.findFirst({
        where: eq(users.id, clerkId),
      });

      req.user = { userId: clerkId, role: existingUser?.role || "USER" };
      console.warn(`[AUTH] ✅ Successfully verified CLERK user: ${req.user.userId}`);
      return next();
    }

    console.warn(`[AUTH] ❌ REJECTED: No valid local JWT and no valid Clerk userId`);
    return res.status(401).json({ error: "Authentication required" });
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ error: "Unauthorized" });
  }
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const role = req.user.role?.toUpperCase();
  if (role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }

  next();
}
