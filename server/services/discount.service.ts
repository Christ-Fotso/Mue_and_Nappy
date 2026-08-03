import { DiscountRepository } from "../repositories/discount.repository";
import type { DiscountCode, InsertDiscountCode } from "@shared/schema";

export class DiscountService {
  private discountRepository: DiscountRepository;

  constructor(discountRepository: DiscountRepository) {
    this.discountRepository = discountRepository;
  }

  async validateCode(code: string, userId: string): Promise<DiscountCode> {
    const discount = await this.discountRepository.findByCode(code);
    
    if (!discount) {
      throw new Error("Invalid discount code");
    }

    if (discount.maxUses !== null && discount.currentUses >= discount.maxUses) {
      throw new Error("Ce code promo a atteint sa limite d'utilisation");
    }

    return discount;
  }

  async calculateDiscount(
    subtotal: number, 
    discountCode: DiscountCode,
    items?: Array<{ price: number; quantity: number; brandId?: string | null }>
  ): Promise<number> {
    let applicableSubtotal = subtotal;

    if (discountCode.applicableTo === "BRAND" && discountCode.applicableBrandId && items) {
      applicableSubtotal = items.reduce((sum, item) => {
        if (item.brandId === discountCode.applicableBrandId) {
          return sum + (item.price * item.quantity);
        }
        return sum;
      }, 0);
    }

    if (discountCode.type === "PERCENTAGE") {
      const percentage = parseFloat(discountCode.value);
      return (applicableSubtotal * percentage) / 100;
    } else {
      return Math.min(parseFloat(discountCode.value), applicableSubtotal);
    }
  }

  async markAsUsed(codeId: string, userId: string): Promise<void> {
    await this.discountRepository.markAsUsed(codeId);
  }

  async getAllCodes(): Promise<DiscountCode[]> {
    return await this.discountRepository.findAll();
  }

  async createCode(data: InsertDiscountCode): Promise<DiscountCode> {
    return await this.discountRepository.create(data);
  }

  async updateCode(id: string, data: Partial<InsertDiscountCode>): Promise<DiscountCode> {
    const updated = await this.discountRepository.update(id, data);
    if (!updated) {
      throw new Error("Discount code not found");
    }
    return updated;
  }

  async deleteCode(id: string): Promise<void> {
    const deleted = await this.discountRepository.delete(id);
    if (!deleted) {
      throw new Error("Discount code not found");
    }
  }
}
