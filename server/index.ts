import fs from "fs";
import path from "path";
import "dotenv/config";
import { loadDockerSecrets, validateRequiredSecrets } from "./utils/secrets";
import { clerkMiddleware } from "@clerk/express";

/**
 * CHARGEMENT CRITIQUE DES SECRETS
 * On doit charger les secrets Docker (ou variables d'env) AVANT d'importer
 * les autres composants de l'application (routes, services), car certains
 * lisent process.env lors de leur initialisation au niveau du module.
 */
loadDockerSecrets();
validateRequiredSecrets();

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

async function start() {
  const express = (await import("express")).default;
  const { runMigrationsWithRetry } = await import("./db/migrate");
  const { registerRoutes } = await import("./routes");
  const { serveStatic, log } = await import("./static");
  const {
      helmetConfig,
      globalRateLimiter,
      hppProtection,
      disableLogsInProduction,
      sanitizeLog,
  } = await import("./middleware/security.middleware");


  const app = express();
  
  // Trust proxy is required when behind Nginx for rate limiting and Clerk
  app.set('trust proxy', 1);

  // Désactiver les logs en production (SÉCURITÉ)
  disableLogsInProduction();

  // Middlewares de sécurité
  app.use(helmetConfig); // Headers de sécurité HTTP
  app.use(globalRateLimiter); // Rate limiting global
  app.use(hppProtection); // Protection HTTP Parameter Pollution

  app.use(express.json({
      verify: (req: any, _res, buf) => {
          req.rawBody = buf;
      },
      limit: '10mb', // Limite de taille de payload
  }));
  app.use(express.urlencoded({ extended: false, limit: '10mb' }));

  // Support both VITE_CLERK_PUBLISHABLE_KEY and CLERK_PUBLISHABLE_KEY for Clerk SDK
  if (!process.env.CLERK_PUBLISHABLE_KEY && process.env.VITE_CLERK_PUBLISHABLE_KEY) {
    process.env.CLERK_PUBLISHABLE_KEY = process.env.VITE_CLERK_PUBLISHABLE_KEY;
  }

  // Add Clerk middleware
  app.use(clerkMiddleware());

  app.use('/uploads', express.static('uploads'));

  app.use((req, res, next) => {
      const start = Date.now();
      const path = req.path;
      let capturedJsonResponse: Record<string, any> | undefined = undefined;

      const originalResJson = res.json;
      res.json = function (bodyJson, ...args) {
          capturedJsonResponse = bodyJson;
          return originalResJson.apply(this, [bodyJson, ...args]);
      };

      res.on("finish", () => {
          const duration = Date.now() - start;
          if (path.startsWith("/api")) {
              let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;

              // Sanitizer les logs pour ne pas exposer de données sensibles
              if (capturedJsonResponse && process.env.NODE_ENV === "development") {
                  const sanitized = sanitizeLog(capturedJsonResponse);
                  logLine += ` :: ${sanitized}`;
              }

              if (logLine.length > 80) {
                  logLine = logLine.slice(0, 79) + "…";
              }

              log(logLine);
          }
      });

      next();
  });

  // === RUN DATABASE MIGRATIONS BEFORE STARTING (WITH RETRY) ===
  await runMigrationsWithRetry();

  const server = await registerRoutes(app);


  app.use((err: any, _req: any, res: any, _next: any) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      if (process.env.NODE_ENV === "development") {
          console.error("Error:", err);
      } else {
          console.error(`Error ${status}: ${message}`);
      }

      res.status(status).json({ message });
  });

  if (app.get("env") === "development") {
      const viteModule = "./vite";
      const { setupVite } = await import(/* @vite-ignore */ viteModule);
      await setupVite(app, server);
  } else {
      serveStatic(app);
  }

  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen(port, "0.0.0.0", () => {
      log(`serving on port ${port}`);
  });
}

start().catch(async (err) => {
    console.error("⛔ CRITICAL STARTUP ERROR:", err);
    // FALLBACK SERVER FOR DEBUGGING PRODUCTION CRASHES
    try {
        const express = (await import("express")).default;
        const app = express();
        app.use('*', (req, res) => {
            res.status(500).send(`<h1>CRITICAL STARTUP ERROR</h1><pre>${err.stack || err.message || err}</pre>`);
        });
        const port = parseInt(process.env.PORT || '5000', 10);
        app.listen(port, "0.0.0.0", () => {
            console.log(`Fallback error server listening on port ${port}`);
        });
    } catch (fallbackErr) {
        process.exit(1);
    }
});
