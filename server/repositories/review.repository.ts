import { db } from "../db";
import { reviews, users, orderItems, orders, products, reviewTokens, type Review, type InsertReview, type ReviewToken } from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export interface ReviewWithUser extends Review {
  userName: string | null;
  pseudonym: string | null;
}

export class ReviewRepository {
  async create(data: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(data).returning();
    return review;
  }

  async findByProductId(productId: string): Promise<ReviewWithUser[]> {
    const result = await db
      .select({
        id: reviews.id,
        productId: reviews.productId,
        userId: reviews.userId,
        orderId: reviews.orderId,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        pseudonym: reviews.pseudonym,
        userName: users.name,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt));

    return result as ReviewWithUser[];
  }

  async findByUserAndProduct(userId: string, productId: string): Promise<Review | undefined> {
    return await db.query.reviews.findFirst({
      where: and(
        eq(reviews.userId, userId),
        eq(reviews.productId, productId)
      ),
    });
  }

  async findById(id: string): Promise<Review | undefined> {
    return await db.query.reviews.findFirst({
      where: eq(reviews.id, id),
    });
  }

  /**
   * Vérifie si l'utilisateur a reçu le produit (commande avec status DELIVERED)
   */
  async userHasReceivedProduct(userId: string, productId: string): Promise<boolean> {
    const result = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(
        and(
          eq(orders.userId, userId),
          eq(orderItems.productId, productId),
          eq(orders.status, 'DELIVERED')
        )
      );

    return result[0]?.count > 0;
  }

  /**
   * Vérifie si l'utilisateur a acheté le produit (commande confirmée)
   */
  async userHasPurchasedProduct(userId: string, productId: string): Promise<boolean> {
    const result = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(
        and(
          eq(orders.userId, userId),
          eq(orderItems.productId, productId),
          eq(orders.status, 'CONFIRMED')
        )
      );

    return result[0]?.count > 0;
  }

  async getProductRatingStats(productId: string): Promise<{ averageRating: number; totalReviews: number }> {
    const result = await db
      .select({
        averageRating: sql<number>`COALESCE(ROUND(AVG(${reviews.rating})::numeric, 2), 0)`,
        totalReviews: sql<number>`COALESCE(COUNT(${reviews.id}), 0)`,
      })
      .from(reviews)
      .where(eq(reviews.productId, productId));

    return {
      averageRating: Number(result[0]?.averageRating || 0),
      totalReviews: Number(result[0]?.totalReviews || 0),
    };
  }

  async delete(id: string): Promise<void> {
    await db.delete(reviews).where(eq(reviews.id, id));
  }

  async getRecentReviews(limit = 10): Promise<any[]> {
    const result = await db
      .select({
        id: reviews.id,
        productId: reviews.productId,
        userId: reviews.userId,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        pseudonym: reviews.pseudonym,
        userName: users.name,
        productTitleFr: products.titleFr,
        productTitleEn: products.titleEn,
        productTitleDe: products.titleDe,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .leftJoin(products, eq(reviews.productId, products.id))
      .where(sql`${reviews.rating} >= 4`) // Prioriser les bons avis
      .orderBy(desc(reviews.createdAt))
      .limit(limit);

    return result;
  }

  // --- Review Tokens ---

  async createReviewToken(productId?: string): Promise<string> {
    const [result] = await db
      .insert(reviewTokens)
      .values(productId ? { productId } : {})
      .returning({ token: reviewTokens.token });
    return result.token;
  }

  async findReviewToken(token: string): Promise<ReviewToken | undefined> {
    return await db.query.reviewTokens.findFirst({
      where: eq(reviewTokens.token, token),
    });
  }

  async markReviewTokenAsUsed(tokenId: string, userId?: string): Promise<void> {
    await db
      .update(reviewTokens)
      .set({ isUsed: true, usedByUserId: userId || null })
      .where(eq(reviewTokens.id, tokenId));
  }
}
