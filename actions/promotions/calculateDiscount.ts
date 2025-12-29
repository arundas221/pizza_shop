import type { AppliedDiscount, IPromotion, ICoupon } from "@/types/promotion";

export interface CartItem {
  id: number;
  price: number;
  quantity: number;
}

export function calculateDiscount(
  subtotal: number,
  cartItems: CartItem[],
  promotions: IPromotion[],
  coupon?: ICoupon
): {
  discountAmount: number;
  appliedDiscounts: AppliedDiscount[];
  finalTotal: number;
} {
  let totalDiscount = 0;
  const appliedDiscounts: AppliedDiscount[] = [];

  // Apply promotions
  for (const promotion of promotions) {
    if (!promotion.isActive) continue;

    // Check minimum purchase
    if (promotion.minPurchaseAmount && subtotal < promotion.minPurchaseAmount) {
      continue;
    }

    // Check if promotion applies to cart items
    const applicableItems = cartItems.filter((item) =>
      promotion.products?.some((p) => p.id === item.id)
    );

    if (
      applicableItems.length === 0 &&
      promotion.products &&
      promotion.products.length > 0
    ) {
      continue; // Promotion doesn't apply to any cart items
    }

    let discount = 0;

    if (promotion.discountType === "percentage") {
      const applicableSubtotal =
        applicableItems.length > 0
          ? applicableItems.reduce(
              (sum, item) => sum + item.price * item.quantity,
              0
            )
          : subtotal;

      discount = (applicableSubtotal * promotion.discountValue) / 100;

      if (promotion.maxDiscountAmount) {
        discount = Math.min(discount, promotion.maxDiscountAmount);
      }
    } else if (promotion.discountType === "fixed_amount") {
      discount = promotion.discountValue;
    } else if (promotion.discountType === "bogo") {
      // Buy 1 Get 1: For applicable items, every 2nd item is free
      applicableItems.forEach((item) => {
        const freeQuantity = Math.floor(item.quantity / 2);
        discount += freeQuantity * item.price;
      });
    }

    if (discount > 0) {
      totalDiscount += discount;
      appliedDiscounts.push({
        type: "promotion",
        id: promotion.id,
        name: promotion.title,
        discountType: promotion.discountType,
        discountValue: promotion.discountValue,
        discountAmount: discount,
        maxDiscountAmount: promotion.maxDiscountAmount,
      });
    }
  }

  // Apply coupon (only one coupon can be applied)
  if (coupon) {
    let couponDiscount = 0;

    if (coupon.discountType === "percentage") {
      couponDiscount = (subtotal * coupon.discountValue) / 100;

      if (coupon.maxDiscountAmount) {
        couponDiscount = Math.min(couponDiscount, coupon.maxDiscountAmount);
      }
    } else if (coupon.discountType === "fixed_amount") {
      couponDiscount = coupon.discountValue;
    }

    // Coupon discount applies to subtotal after promotions
    const subtotalAfterPromotions = subtotal - totalDiscount;
    couponDiscount = Math.min(couponDiscount, subtotalAfterPromotions);

    if (couponDiscount > 0) {
      totalDiscount += couponDiscount;
      appliedDiscounts.push({
        type: "coupon",
        id: coupon.id,
        name: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: couponDiscount,
        maxDiscountAmount: coupon.maxDiscountAmount,
      });
    }
  }

  // Ensure discount doesn't exceed subtotal
  totalDiscount = Math.min(totalDiscount, subtotal);

  return {
    discountAmount: totalDiscount,
    appliedDiscounts,
    finalTotal: subtotal - totalDiscount,
  };
}
