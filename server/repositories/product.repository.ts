import { db } from "../db";
import { products, reviews, brands, type Product, type InsertProduct } from "@shared/schema";
import { eq, or, ilike, sql, avg, count } from "drizzle-orm";

export interface ProductWithReviews extends Product {
  brandName: string | null;
}

export class ProductRepository {
  async create(data: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(data).returning();
    return product;
  }

  async findAll(): Promise<ProductWithReviews[]> {
    const result = await db
      .select({
        id: products.id,
        brandId: products.brandId,
        brandName: brands.name,
        titleFr: products.titleFr,
        titleDe: products.titleDe,
        titleEn: products.titleEn,
        descriptionFr: products.descriptionFr,
        descriptionDe: products.descriptionDe,
        descriptionEn: products.descriptionEn,
        price: products.price,
        discountPercentage: products.discountPercentage,
        quantityInStock: products.quantityInStock,
        category: products.category,
        imageUrl1: products.imageUrl1,
        imageUrl2: products.imageUrl2,
        altTextFr: products.altTextFr,
        altTextDe: products.altTextDe,
        altTextEn: products.altTextEn,
        createdAt: products.createdAt,
        averageRating: products.averageRating,
        reviewCount: products.reviewCount,
        orderCount: products.orderCount,
      })
      .from(products)
      .leftJoin(brands, eq(products.brandId, brands.id))
      .orderBy(sql`${products.createdAt} DESC`);

    return result.map((row) => ({
      ...row,
      averageRating: row.averageRating?.toString() || "0",
    }));
  }

  async findById(id: string): Promise<Product | undefined> {
    return await db.query.products.findFirst({
      where: eq(products.id, id),
    });
  }

  async search(query: string): Promise<ProductWithReviews[]> {
    const searchTerm = `%${query}%`;
    const result = await db
      .select({
        id: products.id,
        brandId: products.brandId,
        brandName: brands.name,
        titleFr: products.titleFr,
        titleDe: products.titleDe,
        titleEn: products.titleEn,
        descriptionFr: products.descriptionFr,
        descriptionDe: products.descriptionDe,
        descriptionEn: products.descriptionEn,
        price: products.price,
        discountPercentage: products.discountPercentage,
        quantityInStock: products.quantityInStock,
        category: products.category,
        imageUrl1: products.imageUrl1,
        imageUrl2: products.imageUrl2,
        altTextFr: products.altTextFr,
        altTextDe: products.altTextDe,
        altTextEn: products.altTextEn,
        createdAt: products.createdAt,
        averageRating: products.averageRating,
        reviewCount: products.reviewCount,
        orderCount: products.orderCount,
      })
      .from(products)
      .leftJoin(brands, eq(products.brandId, brands.id))
      .where(
        or(
          ilike(products.titleFr, searchTerm),
          ilike(products.titleDe, searchTerm),
          ilike(products.titleEn, searchTerm),
          ilike(products.descriptionFr, searchTerm),
          ilike(products.descriptionDe, searchTerm),
          ilike(products.descriptionEn, searchTerm)
        )
      );

    return result.map((row) => ({
      ...row,
      averageRating: row.averageRating?.toString() || "0",
    }));
  }

  async update(id: string, data: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updated] = await db
      .update(products)
      .set(data)
      .where(eq(products.id, id))
      .returning();
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
    return result.length > 0;
  }

  async updateStock(id: string, quantity: number): Promise<Product | undefined> {
    const [updated] = await db
      .update(products)
      .set({ quantityInStock: sql`${products.quantityInStock} - ${quantity}` })
      .where(eq(products.id, id))
      .returning();
    return updated;
  }
}
