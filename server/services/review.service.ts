import { ReviewRepository } from "../repositories/review.repository";
import { ProductRepository } from "../repositories/product.repository";
import { type ApiInsertReview } from "@shared/schema";

export class ReviewService {
  constructor(
    private reviewRepo: ReviewRepository,
    private productRepo: ProductRepository
  ) { }

  async createReview(userId: string | null, data: ApiInsertReview, token?: string) {
    // Vérifier si l'utilisateur a déjà noté ce produit (seulement s'il est connecté)
    if (userId) {
      const existingReview = await this.reviewRepo.findByUserAndProduct(userId, data.productId);
      if (existingReview) {
        throw new Error("You have already reviewed this product");
      }
    }

    // Validation du droit de laisser un avis
    let reviewTokenId: string | null = null;

    if (token) {
      const reviewToken = await this.reviewRepo.findReviewToken(token);
      if (!reviewToken) {
        throw new Error("Lien d'avis invalide");
      }
      // Le lien ne s'expire plus et n'est plus à usage unique
      /* if (reviewToken.isUsed) {
        throw new Error("Ce lien d'avis a déjà été utilisé");
      } */
      if (reviewToken.productId && reviewToken.productId !== data.productId) {
        throw new Error("Ce lien d'avis ne correspond pas à ce produit");
      }
      reviewTokenId = reviewToken.id;
    } else {
      // Pas de token = obligation d'avoir commandé le produit (donc être connecté)
      if (!userId) {
        throw new Error("Vous devez être connecté ou utiliser un lien d'avis pour laisser un commentaire");
      }
      const hasPurchased = await this.reviewRepo.userHasPurchasedProduct(userId, data.productId);
      if (!hasPurchased) {
        throw new Error("Vous devez avoir commandé ce produit pour laisser un avis");
      }
    }

    // Créer le review
    const review = await this.reviewRepo.create({
      ...data,
      userId,
    });

    // Mettre à jour les statistiques du produit
    await this.updateProductStats(data.productId);

    // Marquer le token comme utilisé si on est passé par un lien
    // DÉSACTIVÉ : les liens peuvent être partagés et réutilisés à l'infini
    /* if (reviewTokenId) {
      await this.reviewRepo.markReviewTokenAsUsed(reviewTokenId, userId || undefined);
    } */

    return review;
  }

  async getProductReviews(productId: string) {
    const reviews = await this.reviewRepo.findByProductId(productId);
    const stats = await this.reviewRepo.getProductRatingStats(productId);

    return {
      reviews,
      stats,
    };
  }

  async getRecentReviews(limit = 10) {
    return await this.reviewRepo.getRecentReviews(limit);
  }

  async deleteReview(reviewId: string, userId: string) {
    const review = await this.reviewRepo.findById(reviewId);
    if (!review || review.userId !== userId) {
      throw new Error("Review not found or unauthorized");
    }

    const productId = review.productId;
    await this.reviewRepo.delete(reviewId);

    // Mettre à jour les statistiques du produit
    await this.updateProductStats(productId);

    return true;
  }

  /**
   * Met à jour les statistiques du produit (note moyenne et nombre de reviews)
   */
  private async updateProductStats(productId: string) {
    const stats = await this.reviewRepo.getProductRatingStats(productId);

    await this.productRepo.update(productId, {
      averageRating: stats.averageRating.toString(),
      reviewCount: stats.totalReviews,
    });
  }

  // --- Review Tokens ---
  async generateReviewToken(productId?: string): Promise<string> {
    return await this.reviewRepo.createReviewToken(productId);
  }

  async validateReviewToken(token: string) {
    const reviewToken = await this.reviewRepo.findReviewToken(token);
    
    if (!reviewToken) {
      return { valid: false, message: "Lien invalide ou introuvable." };
    }

    // Vérifier si le lien a plus de 7 jours
    // DÉSACTIVÉ : Les liens n'expirent jamais
    /*
    const now = new Date();
    const tokenDate = new Date(reviewToken.createdAt);
    const diffTime = Math.abs(now.getTime() - tokenDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

    if (diffDays > 7) {
      return { valid: false, message: "Ce lien a expiré (valable 7 jours uniquement)." };
    }
    */

    return { valid: true, productId: reviewToken.productId || null };
  }

  /**
   * Vérifie si un utilisateur peut noter un produit
   */
  async canUserReviewProduct(userId: string, productId: string): Promise<boolean> {
    // Vérifier si déjà noté
    const existingReview = await this.reviewRepo.findByUserAndProduct(userId, productId);
    if (existingReview) {
      return false;
    }

    return true;
  }
}
