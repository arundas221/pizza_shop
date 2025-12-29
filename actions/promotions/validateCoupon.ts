"use server";

import { strapiClient } from "@/lib/strapi";
import type { ICoupon } from "@/types/promotion";

function transformCoupon(coupon: any): ICoupon {
  return {
    id: coupon.id,
    code: coupon.Code || coupon.attributes?.Code,
    description: coupon.Description || coupon.attributes?.Description,
    discountType: (coupon.DiscountType || coupon.attributes?.DiscountType) as
      | "percentage"
      | "fixed_amount",
    discountValue: parseFloat(
      coupon.DiscountValue || coupon.attributes?.DiscountValue || "0"
    ),
    startDate: coupon.StartDate || coupon.attributes?.StartDate,
    endDate: coupon.EndDate || coupon.attributes?.EndDate,
    isActive: coupon.IsActive !== false,
    usageLimit: coupon.UsageLimit || coupon.attributes?.UsageLimit,
    usageCount: coupon.UsageCount || coupon.attributes?.UsageCount || 0,
    minPurchaseAmount:
      coupon.MinPurchaseAmount || coupon.attributes?.MinPurchaseAmount,
    maxDiscountAmount:
      coupon.MaxDiscountAmount || coupon.attributes?.MaxDiscountAmount,
    isSingleUse: coupon.IsSingleUse || coupon.attributes?.IsSingleUse || false,
  };
}

export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<{ success: boolean; coupon?: ICoupon; message: string }> {
  try {
    if (!code || code.trim() === "") {
      return { success: false, message: "Coupon code is required" };
    }

    const response = await strapiClient.validateCoupon(
      code.toUpperCase().trim()
    );

    if (response?.error || !response?.data) {
      return { success: false, message: "Invalid or expired coupon code" };
    }

    const coupon = transformCoupon(response.data);

    // Check usage limit
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return {
        success: false,
        message: "This coupon has reached its usage limit",
      };
    }

    // Check minimum purchase amount
    if (coupon.minPurchaseAmount && subtotal < coupon.minPurchaseAmount) {
      return {
        success: false,
        message: `Minimum purchase of ${coupon.minPurchaseAmount} required for this coupon`,
      };
    }

    return { success: true, coupon, message: "Coupon applied successfully" };
  } catch (error: any) {
    console.error("Error validating coupon:", error);
    return {
      success: false,
      message: error?.message || "Failed to validate coupon",
    };
  }
}
