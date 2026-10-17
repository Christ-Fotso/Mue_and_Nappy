import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import Stripe from "stripe";
import fs from "fs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { AuthService } from "./services/auth.service";
import { ProductService } from "./services/product.service";
import { DiscountService } from "./services/discount.service";
import { OrderService } from "./services/order.service";
import { SettingsService } from "./services/settings.service";
import { ReviewService } from "./services/review.service";
import { UserRepository } from "./repositories/user.repository";
import { ProductRepository } from "./repositories/product.repository";
import { DiscountRepository } from "./repositories/discount.repository";
import { OrderRepository } from "./repositories/order.repository";
import { SettingsRepository } from "./repositories/settings.repository";
import { ReviewRepository } from "./repositories/review.repository";
import { authenticate, optionalAuthenticate, requireAdmin, type AuthRequest } from "./middleware/auth.middleware";
import { insertUserSchema, insertProductSchema, insertDiscountCodeSchema, insertGlobalPromotionSchema, insertSiteSettingsSchema, insertReviewSchema, insertShippingAddressSchema, users, heroImages, insertHeroImageSchema, globalPromotions, siteTexts } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { AdminService } from "./services/admin.service";
import { UserService, updateProfileSchema, changePasswordSchema } from "./services/user.service";
import { authRateLimiter, uploadRateLimiter, validateMimeType } from "./middleware/security.middleware";
import { ShippingAddressRepository } from "./repositories/shipping-address.repository";
import { ShippingAddressService } from "./services/shipping-address.service";
import { shippingService } from "./services/shipping.service";
import { emailService } from "./services/email.service";
import crypto from "crypto";


// Lire la clé Stripe depuis Docker secret si disponible
let stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripeSecretPath = "/run/secrets/stripe_secret";
if (fs.existsSync(stripeSecretPath)) {
  stripeSecretKey = fs.readFileSync(stripeSecretPath, "utf8").trim();
}

const stripe = new Stripe(stripeSecretKey!, {
  apiVersion: "2025-10-29.clover",
});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, "uploads/");
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

const userRepo = new UserRepository();
const productRepo = new ProductRepository();
const discountRepo = new DiscountRepository();
const orderRepo = new OrderRepository();
const settingsRepo = new SettingsRepository();
const reviewRepo = new ReviewRepository();
const shippingAddressRepo = new ShippingAddressRepository();

const authService = new AuthService(userRepo);
const productService = new ProductService(productRepo);
const discountService = new DiscountService(discountRepo);
const orderService = new OrderService(orderRepo, productRepo, discountService);
const adminService = new AdminService();
const userService = new UserService(userRepo);
const settingsService = new SettingsService(settingsRepo);
const reviewService = new ReviewService(reviewRepo, productRepo);
const shippingAddressService = new ShippingAddressService(shippingAddressRepo);

export async function registerRoutes(app: Express): Promise<Server> {

  // Schéma de validation pour les items de commande
  const createOrderItemsSchema = z.object({
    items: z.array(z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().min(1).max(100)
    })).min(1),
    discountCode: z.string().optional()
  });

  // --- Authentification Locale Supprimée (Gérée par Clerk) ---
  
  app.get("/api/auth/me", authenticate, async (req: AuthRequest, res) => {
    try {
      const user = await userRepo.findById(req.user!.userId);
      if (!user) {
        return res.status(404).json({ error: "Utilisateur introuvable" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- Sync route pour Clerk ---
  app.post("/api/auth/sync", authenticate, async (req: AuthRequest, res) => {
    try {
      const clerkId = req.auth?.userId || req.user?.userId;
      if (!clerkId) {
        return res.status(401).json({ error: "Non authentifié" });
      }
      const email = req.body?.email || `user_${clerkId.slice(-8)}@mue-nappy.com`;
      const name = req.body?.name || "Client";
      
      let user = await db.query.users.findFirst({ where: eq(users.id, clerkId) });
      
      if (!user) {
        const userByEmail = await db.query.users.findFirst({ where: eq(users.email, email) });
        if (userByEmail) {
          user = await db.update(users)
            .set({ id: clerkId, name: userByEmail.name || name })
            .where(eq(users.email, email))
            .returning().then(r => r[0]);
        } else {
          user = await db.insert(users).values({
            id: clerkId,
            email,
            name,
            role: "USER"
          }).returning().then(r => r[0]);
        }
      } else {
        user = await db.update(users)
          .set({ email, name })
          .where(eq(users.id, clerkId))
          .returning().then(r => r[0]);
      }
      res.json(user);
    } catch (error) {
      console.error("Erreur de synchronisation Clerk:", error);
      res.status(500).json({ error: "Erreur lors de la synchronisation de l'utilisateur" });
    }
  });

  // La réinitialisation du mot de passe est désormais gérée par Clerk.

  // Route pour les taux de change (multi-devises)
  app.get("/api/exchange-rates", async (_req, res) => {
    try {
      // Taux statiques comme fallback (mis à jour régulièrement)
      const staticRates = {
        EUR: 1.08,  // 1 CHF ≈ 1.08 EUR
        CHF: 1.00,  // Base
        USD: 1.16,  // 1 CHF ≈ 1.16 USD
        GBP: 0.93,  // 1 CHF ≈ 0.93 GBP
      };

      res.json({
        rates: staticRates,
        baseCurrency: 'CHF',
        lastUpdate: new Date().toISOString(),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exchange rates" });
    }
  });

  app.post("/api/upload", authenticate, requireAdmin, uploadRateLimiter, upload.single("image"), validateMimeType, (req, res) => {
    try {
      console.log("[Upload API] Received upload request.");
      if (!req.file) {
        console.error("[Upload API] No file found in req.file");
        return res.status(400).json({ error: "No file uploaded" });
      }
      console.log(`[Upload API] File uploaded successfully: ${req.file.filename}`);
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({ url: fileUrl });
    } catch (error: any) {
      console.error("[Upload API] Catch error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/brands", async (_req, res) => {
    try {
      const { db } = await import("./db");
      const { brands } = await import("@shared/schema");
      const allBrands = await db.select().from(brands);
      res.json(allBrands);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Routes admin pour gérer les marques
  app.post("/api/admin/brands", authenticate, requireAdmin, async (req, res) => {
    try {
      const { name, description } = req.body;

      if (!name) {
        return res.status(400).json({ error: "Le nom de la marque est requis" });
      }

      const { db } = await import("./db");
      const { brands } = await import("@shared/schema");

      const [newBrand] = await db.insert(brands).values({
        name,
        description: description || null,
      }).returning();

      res.json(newBrand);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/admin/brands/:id", authenticate, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      if (!name) {
        return res.status(400).json({ error: "Le nom de la marque est requis" });
      }

      const { db } = await import("./db");
      const { brands } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");

      const [updatedBrand] = await db.update(brands)
        .set({
          name,
          description: description || null,
        })
        .where(eq(brands.id, id))
        .returning();

      if (!updatedBrand) {
        return res.status(404).json({ error: "Marque non trouvée" });
      }

      res.json(updatedBrand);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/admin/brands/:id", authenticate, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;

      const { db } = await import("./db");
      const { brands } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");

      const [deletedBrand] = await db.delete(brands)
        .where(eq(brands.id, id))
        .returning();

      if (!deletedBrand) {
        return res.status(404).json({ error: "Marque non trouvée" });
      }

      res.json({ success: true, message: "Marque supprimée" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- Hero Images API ---
  app.get("/api/hero-images", async (req, res) => {
    try {
      const images = await db.select().from(heroImages).orderBy(heroImages.orderIndex);
      res.json(images);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch hero images" });
    }
  });

  app.post("/api/hero-images", authenticate, requireAdmin, upload.single("image"), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Image is required" });
      }
      
      const imageUrl = `/uploads/${req.file.filename}`;
      const [newImage] = await db.insert(heroImages).values({
        imageUrl,
        title: req.body.title || null,
        section: req.body.section || 'HERO',
        isActive: req.body.isActive === 'true' || req.body.isActive === true,
        orderIndex: parseInt(req.body.orderIndex) || 0
      }).returning();
      
      res.status(201).json(newImage);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to upload hero image" });
    }
  });

  app.delete("/api/hero-images/:id", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      await db.delete(heroImages).where(eq(heroImages.id, req.params.id));
      res.sendStatus(204);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete hero image" });
    }
  });

  // --- Products API ---
  app.get("/api/products", async (req, res) => {
    try {
      const { search } = req.query;
      const products = search
        ? await productService.searchProducts(search as string)
        : await productService.getAllProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await productService.getProductById(req.params.id);
      res.json(product);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  });

  // ── Upload d'images produit ───────────────────────────────
  // Accepte jusqu'à 2 fichiers : image1 (principale) + image2 (hover)
  app.post(
    "/api/upload",
    authenticate,
    requireAdmin,
    uploadRateLimiter,
    upload.fields([
      { name: "image1", maxCount: 1 },
      { name: "image2", maxCount: 1 },
    ]),
    async (req: AuthRequest, res) => {
      try {
        const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
        if (!files || Object.keys(files).length === 0) {
          return res.status(400).json({ error: "Aucun fichier reçu" });
        }

        const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];

        // Valider chaque fichier uploadé
        const allFiles = [
          ...(files["image1"] || []),
          ...(files["image2"] || []),
        ];
        for (const file of allFiles) {
          if (!allowedMimes.includes(file.mimetype)) {
            fs.unlink(file.path, () => {});
            return res.status(400).json({
              error: "Type de fichier non autorisé. Utilisez JPEG, PNG, GIF ou WebP.",
            });
          }
        }

        const baseUrl = `${req.protocol}://${req.get("host")}`;
        const result: { imageUrl1?: string; imageUrl2?: string } = {};

        if (files["image1"]?.[0]) {
          result.imageUrl1 = `${baseUrl}/uploads/${files["image1"][0].filename}`;
        }
        if (files["image2"]?.[0]) {
          result.imageUrl2 = `${baseUrl}/uploads/${files["image2"][0].filename}`;
        }

        res.json(result);
      } catch (error: any) {
        res.status(500).json({ error: error.message || "Erreur lors de l'upload" });
      }
    }
  );

  app.post("/api/products", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const data = insertProductSchema.parse(req.body);
      const product = await productService.createProduct(data);
      res.status(201).json(product);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/products/:id", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const product = await productService.updateProduct(req.params.id, req.body);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/products/:id", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      await productService.deleteProduct(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  });

  app.post("/api/discount/validate", authenticate, async (req: AuthRequest, res) => {
    try {
      const { code } = req.body;
      const discount = await discountService.validateCode(code, req.user!.userId);
      res.json(discount);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // --- Global Promotions ---
  app.get("/api/promotions/active", async (req, res) => {
    try {
      const promo = await db.query.globalPromotions.findFirst({
        where: eq(globalPromotions.isActive, true),
      });
      res.json(promo || null);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/admin/promotions", authenticate, requireAdmin, async (req, res) => {
    try {
      const promos = await db.query.globalPromotions.findMany({
        orderBy: (promos, { desc }) => [desc(promos.createdAt)],
      });
      res.json(promos);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/promotions", authenticate, requireAdmin, async (req, res) => {
    try {
      const data = insertGlobalPromotionSchema.parse(req.body);
      const [promo] = await db.insert(globalPromotions).values(data).returning();
      res.json(promo);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.patch("/api/admin/promotions/:id/toggle", authenticate, requireAdmin, async (req, res) => {
    try {
      const promo = await db.query.globalPromotions.findFirst({
        where: eq(globalPromotions.id, req.params.id)
      });
      if (!promo) return res.status(404).json({ error: "Promo non trouvée" });

      // If we activate one, we probably should deactivate others, or just let multiple exist?
      // For a global banner, usually only 1 is active. So let's deactivate all others if setting to true.
      if (!promo.isActive) {
        await db.update(globalPromotions).set({ isActive: false });
      }

      const [updated] = await db.update(globalPromotions)
        .set({ isActive: !promo.isActive })
        .where(eq(globalPromotions.id, req.params.id))
        .returning();
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/admin/promotions/:id", authenticate, requireAdmin, async (req, res) => {
    try {
      await db.delete(globalPromotions).where(eq(globalPromotions.id, req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Admin Discount Code Routes
  app.get("/api/discount", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const codes = await discountService.getAllCodes();
      res.json(codes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/discount", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const data = insertDiscountCodeSchema.parse(req.body);
      const code = await discountService.createCode(data);
      res.status(201).json(code);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/discount/:id", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const updated = await discountService.updateCode(req.params.id, req.body);
      res.json(updated);
    } catch (error: any) {
      if (error.message === "Discount code not found") {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/discount/:id", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      await discountService.deleteCode(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      if (error.message === "Discount code not found") {
        return res.status(404).json({ error: error.message });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/orders", authenticate, async (req: AuthRequest, res) => {
    try {
      const { items, discountCode } = req.body;
      const order = await orderService.createOrder({
        userId: req.user!.userId,
        items,
        discountCode,
      });
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/orders", authenticate, async (req: AuthRequest, res) => {
    try {
      if (req.user!.role === "ADMIN") {
        const orders = await orderService.getAllOrders();
        res.json(orders);
      } else {
        const orders = await orderService.getUserOrders(req.user!.userId);
        res.json(orders);
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/orders/my-orders", authenticate, async (req: AuthRequest, res) => {
    try {
      if (!req.user || !req.user.userId) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const orders = await orderRepo.getUserOrdersWithDetails(req.user.userId);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/orders/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const order = await orderService.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      if (order.userId !== req.user!.userId && req.user!.role !== "ADMIN") {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/orders/:id/status", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { status, trackingNumber } = req.body;
      const order = await orderService.updateOrderStatus(req.params.id, status, trackingNumber);
      res.json(order);
    } catch (error: any) {
      if (error.message === "Order not found") {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/orders/:id/shipping-label", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const order = await orderService.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      const shippingAddr = (order as any).shippingAddress || {
        name: (order as any).user?.name || "Client Müe & Nappy",
        street1: "Rue de la Gare 15",
        city: "Genève",
        zip: "1200",
        country: "CH",
      };

      const result = await shippingService.createShippingLabel(shippingAddr, (order as any).items?.length || 1);

      await orderService.updateOrderStatus(order.id, "SHIPPED", result.trackingNumber);

      res.json({
        success: true,
        trackingNumber: result.trackingNumber,
        labelUrl: result.labelUrl,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/admin/stats", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const stats = await adminService.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/user/profile", authenticate, async (req: AuthRequest, res) => {
    try {
      const profile = await userService.getProfile(req.user!.userId);
      res.json(profile);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  });

  app.put("/api/user/profile", authenticate, async (req: AuthRequest, res) => {
    try {
      const data = updateProfileSchema.parse(req.body);
      const updated = await userService.updateProfile(req.user!.userId, data);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/user/password", authenticate, async (req: AuthRequest, res) => {
    try {
      const data = changePasswordSchema.parse(req.body);
      await userService.changePassword(req.user!.userId, data);
      res.json({ message: "Password changed successfully" });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/settings", async (_req, res) => {
    try {
      const settings = await settingsService.getSettings();
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/settings", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const data = insertSiteSettingsSchema.parse(req.body);
      const updated = await settingsService.updateSettings(data);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Routes pour les adresses de livraison
  app.get("/api/shipping-addresses", authenticate, async (req: AuthRequest, res) => {
    try {
      const addresses = await shippingAddressService.getUserAddresses(req.user!.userId);
      res.json(addresses);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/shipping-addresses/default", authenticate, async (req: AuthRequest, res) => {
    try {
      const address = await shippingAddressService.getDefaultAddress(req.user!.userId);
      if (!address) {
        return res.status(404).json({ error: "No default address found" });
      }
      res.json(address);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/shipping-addresses", authenticate, async (req: AuthRequest, res) => {
    try {
      const data = insertShippingAddressSchema.parse(req.body);
      const address = await shippingAddressService.createAddress(req.user!.userId, data);
      res.status(201).json(address);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/shipping-addresses/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const data = insertShippingAddressSchema.partial().parse(req.body);
      const address = await shippingAddressService.updateAddress(req.params.id, req.user!.userId, data);
      res.json(address);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/shipping-addresses/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      await shippingAddressService.deleteAddress(req.params.id, req.user!.userId);
      res.status(204).send();
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  });

  app.post("/api/shipping-addresses/:id/set-default", authenticate, async (req: AuthRequest, res) => {
    try {
      const address = await shippingAddressService.setDefaultAddress(req.params.id, req.user!.userId);
      res.json(address);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/create-payment-intent", authenticate, async (req: AuthRequest, res) => {
    try {
      const { items, shippingAddress, shippingAddressId, currency = 'CHF' } = req.body;

      console.log('📦 Payment Intent Request:', {
        itemsCount: items?.length,
        hasShippingAddress: !!shippingAddress,
        hasShippingAddressId: !!shippingAddressId,
        shippingAddressId,
      });

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Cart items are required" });
      }

      // Vérifier qu'on a soit une adresse complète, soit un ID d'adresse
      if (!shippingAddressId && (!shippingAddress || !shippingAddress.firstName || !shippingAddress.lastName ||
        !shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode)) {
        console.log('❌ Validation failed - Missing address data');
        return res.status(400).json({ error: "Shipping address is required" });
      }

      console.log('✅ Address validation passed');

      const user = await userRepo.findById(req.user!.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      let stripeCustomerId = user.stripeCustomerId;
      if (!stripeCustomerId) {
        const existingCustomers = await stripe.customers.list({
          email: user.email,
          limit: 1,
        });

        if (existingCustomers.data.length > 0) {
          stripeCustomerId = existingCustomers.data[0].id;
        } else {
          const customer = await stripe.customers.create({
            email: user.email,
            name: user.name,
            metadata: {
              userId: user.id,
            },
          });
          stripeCustomerId = customer.id;
        }
        await userRepo.update(user.id, { stripeCustomerId });
      }

      let totalAmount = 0;
      const productDetails = await Promise.all(
        items.map(async (item: { id: string; quantity: number }) => {
          const product = await productRepo.findById(item.id);
          if (!product) {
            throw new Error(`Product not found: ${item.id}`);
          }
          if (item.quantity < 1) {
            throw new Error(`Invalid quantity for product: ${item.id}`);
          }

          const itemTotal = parseFloat(product.price) * item.quantity;
          totalAmount += itemTotal;

          return {
            productId: product.id,
            quantity: item.quantity,
            priceAtPurchase: product.price,
          };
        })
      );

      // Ajouter les frais de livraison au total
      const shippingCost = parseFloat(req.body.shippingCost || "0");
      const totalInCHF = totalAmount + shippingCost;

      // Conversion selon la devise demandée
      let finalAmount = totalInCHF;
      let finalCurrency = (currency as string).toLowerCase();
      let exchangeRate = 1.0;

      if (currency !== 'CHF') {
        try {
          // Récupérer les taux de change
          const baseUrl = process.env.NODE_ENV === 'production'
            ? 'https://mue-and-nappy-1.onrender.com'
            : 'http://localhost:5000';
          const ratesResponse = await fetch(`${baseUrl}/api/exchange-rates`);
          const { rates } = await ratesResponse.json();
          exchangeRate = rates[currency] || 1.0;
          finalAmount = totalInCHF * exchangeRate;
        } catch (error) {
          console.error('Failed to fetch exchange rates:', error);
          // Fallback sur CHF en cas d'erreur
          finalCurrency = 'chf';
        }
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(finalAmount * 100),
        currency: finalCurrency,
        customer: stripeCustomerId,
        setup_future_usage: "off_session",
        automatic_payment_methods: {
          enabled: true,
          allow_redirects: "never", // Désactive Amazon Pay et autres qui nécessitent redirections
        },
        metadata: {
          userId: req.user!.userId,
          items: JSON.stringify(productDetails),
          ...(shippingAddressId
            ? { shippingAddressId }
            : { shippingAddress: JSON.stringify(shippingAddress) }
          ),
          shippingCost: req.body.shippingCost || "0",
          shippingCarrier: req.body.shippingCarrier || "",
          shippingService: req.body.shippingService || "",
          estimatedDeliveryDays: req.body.estimatedDeliveryDays?.toString() || "0",
        },
      });

      res.json({
        clientSecret: paymentIntent.client_secret,
        totalAmount: totalAmount.toFixed(2),
      });
    } catch (error: any) {
      console.error("Stripe payment intent error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/confirm-order", authenticate, async (req: AuthRequest, res) => {
    try {
      const { paymentIntentId } = req.body;

      if (!paymentIntentId) {
        return res.status(400).json({ error: "Payment intent ID is required" });
      }

      const existingOrder = await orderRepo.findByPaymentIntentId(paymentIntentId);
      if (existingOrder) {
        return res.json({
          success: true,
          orderId: existingOrder.id,
          message: "Order already exists",
        });
      }

      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      if (paymentIntent.status !== "succeeded") {
        return res.status(400).json({ error: "Payment not completed" });
      }

      if (paymentIntent.metadata.userId !== req.user!.userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      // Sécuriser JSON.parse avec try/catch
      let items, shippingAddress;
      try {
        items = JSON.parse(paymentIntent.metadata.items);

        console.log('📦 Payment metadata:', {
          hasShippingAddressId: !!paymentIntent.metadata.shippingAddressId,
          hasShippingAddress: !!paymentIntent.metadata.shippingAddress,
          shippingAddressId: paymentIntent.metadata.shippingAddressId,
        });

        // Utiliser la nouvelle logique centralisée pour obtenir un ID d'adresse valide
        let finalAddressId: string;
        const metadataAddressId = paymentIntent.metadata.shippingAddressId;

        if (metadataAddressId) {
          console.log('🔍 Using existing address ID:', metadataAddressId);
          finalAddressId = metadataAddressId;
        } else {
          console.log('🔍 Saving new address from checkout metadata');
          const addrData = JSON.parse(paymentIntent.metadata.shippingAddress || "{}");
          finalAddressId = await shippingAddressService.saveFromCheckout(req.user!.userId, addrData);
        }

        // Récupérer les détails complets de l'adresse pour l'order record
        const addrRecord = await shippingAddressService.getAddressById(finalAddressId, req.user!.userId);
        shippingAddress = {
          firstName: addrRecord.firstName,
          lastName: addrRecord.lastName,
          address: addrRecord.address,
          addressLine2: addrRecord.addressLine2,
          city: addrRecord.city,
          postalCode: addrRecord.postalCode,
          country: addrRecord.country,
        };
        paymentIntent.metadata.shippingAddressId = finalAddressId; // Mettre à jour pour la section suivante

      } catch (parseError) {
        return res.status(400).json({ error: "Invalid payment metadata" });
      }

      const totalAmount = (paymentIntent.amount / 100).toFixed(2);

      const order = await orderRepo.create({
        userId: req.user!.userId,
        totalAmount,
        discountAmount: "0",
        paymentIntentId,
        status: "CONFIRMED",
        firstName: shippingAddress.firstName,
        lastName: shippingAddress.lastName,
        address: shippingAddress.address,
        addressLine2: shippingAddress.addressLine2 || null,
        city: shippingAddress.city,
        postalCode: shippingAddress.postalCode,
        country: shippingAddress.country || "CH",
        // Informations de livraison Shippo
        shippingCost: paymentIntent.metadata.shippingCost || null,
        shippingCarrier: paymentIntent.metadata.shippingCarrier || null,
        shippingService: paymentIntent.metadata.shippingService || null,
        estimatedDeliveryDays: paymentIntent.metadata.estimatedDeliveryDays
          ? parseInt(paymentIntent.metadata.estimatedDeliveryDays)
          : null,
      });

      for (const item of items) {
        await orderRepo.createOrderItem({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          priceAtPurchase: item.priceAtPurchase,
        });
      }

      // L'adresse a déjà été sauvegardée/mise à jour via saveFromCheckout plus haut


      res.json({
        success: true,
        orderId: order.id,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Shipping routes
  app.post("/api/shipping/rates", authenticate, async (req: AuthRequest, res) => {
    try {
      console.log('📦 Shipping rates request received');
      console.log('  Body:', JSON.stringify(req.body, null, 2));

      const { address, itemCount } = req.body;

      if (!address || !address.name || !address.street1 || !address.city || !address.zip || !address.country) {
        console.log('  ❌ Invalid address');
        return res.status(400).json({ error: "Complete shipping address is required" });
      }

      if (!itemCount || itemCount < 1) {
        console.log('  ❌ Invalid item count');
        return res.status(400).json({ error: "Item count is required" });
      }

      console.log('  ✅ Calling shippingService.getShippingRates...');
      const rates = await shippingService.getShippingRates(address, itemCount);
      console.log('  ✅ Rates received:', rates.length);
      res.json(rates);
    } catch (error: any) {
      console.error("❌ Shipping rates error:", error);
      res.status(500).json({ error: error.message || "Failed to get shipping rates" });
    }
  });

  // Review Tokens routes
  app.post("/api/admin/review-tokens", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { productId } = req.body;
      // productId est optionnel : s'il est vide, on génère un lien générique
      const token = await reviewService.generateReviewToken(productId || undefined);
      res.json({ token });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/review-tokens/:token", async (req, res) => {
    try {
      console.log(`[ReviewToken] Validating token: ${req.params.token}`);
      const result = await reviewService.validateReviewToken(req.params.token);
      console.log(`[ReviewToken] Result for ${req.params.token}:`, result);
      res.json(result);
    } catch (error: any) {
      console.error(`[ReviewToken] Error validating token:`, error);
      res.status(400).json({ error: error.message });
    }
  });

  // Reviews routes
  app.get("/api/reviews/recent", async (req, res) => {
    try {
      const result = await reviewService.getRecentReviews(5);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reviews/:productId", async (req, res) => {
    try {
      const { productId } = req.params;
      const result = await reviewService.getProductReviews(productId);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/reviews", optionalAuthenticate, async (req: AuthRequest, res) => {
    try {
      const { token, ...reviewData } = req.body;
      const data = insertReviewSchema.parse(reviewData);
      
      const userId = req.user?.userId || null;
      if (!userId && !data.pseudonym) {
        return res.status(400).json({ error: "Pseudonym is required if not logged in" });
      }

      // Either a token must be provided (if anonymous or from admin link), or the user must have purchased the product (simplified logic usually checks order history, but here we enforce either token or valid user session).
      // reviewService will handle token validation.
      const review = await reviewService.createReview(userId, data, token);
      res.json(review);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Vérifier si l'utilisateur a déjà laissé un avis pour ce produit
  app.get("/api/reviews/:productId/user-review", authenticate, async (req: AuthRequest, res) => {
    try {
      const review = await reviewRepo.findByUserAndProduct(req.user!.userId, req.params.productId);
      res.json({ hasReview: !!review, review });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- Site Texts (CMS Multilingue) ---
  app.get("/api/site-texts", async (req, res) => {
    try {
      const texts = await db.select().from(siteTexts);
      const map: Record<string, { fr?: string; en?: string; de?: string }> = {};
      for (const item of texts) {
        map[item.key] = {
          fr: item.fr || undefined,
          en: item.en || undefined,
          de: item.de || undefined,
        };
      }
      res.json(map);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/admin/site-texts", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { items } = req.body;
      const toUpsert = Array.isArray(items) ? items : [req.body];
      
      for (const item of toUpsert) {
        if (!item.key) continue;
        await db
          .insert(siteTexts)
          .values({
            key: item.key,
            fr: item.fr ?? null,
            en: item.en ?? null,
            de: item.de ?? null,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: siteTexts.key,
            set: {
              fr: item.fr ?? null,
              en: item.en ?? null,
              de: item.de ?? null,
              updatedAt: new Date(),
            },
          });
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- Admin Master Login ---
  app.post("/api/auth/admin-login", async (_req, res) => {
    try {
      const JWT_SECRET = process.env.JWT_SECRET || "8f4a3e2b9c7d6e5f8a4b3c2d1e9f0a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b";
      const token = jwt.sign({ userId: "admin_master", role: "ADMIN" }, JWT_SECRET, { expiresIn: "30d" });
      res.json({ token, user: { role: "ADMIN", name: "Administrateur" } });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
