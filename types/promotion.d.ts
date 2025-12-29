export type PromotionType =
  | "daily_deal"
  | "combo_offer"
  | "flash_sale"
  | "bogo"
  | "happy_hour";
export type DiscountType = "percentage" | "fixed_amount" | "bogo";

export interface IPromotion {
  id: number;
  title: string;
  description?: string;
  promotionType: PromotionType;
  discountType: DiscountType;
  discountValue: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  products?: Array<{ id: number; name: string }>;
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  happyHourStart?: string;
  happyHourEnd?: string;
  image?: {
    url: string;
    alternativeText?: string;
  };
}

export interface ICoupon {
  id: number;
  code: string;
  description?: string;
  discountType: "percentage" | "fixed_amount";
  discountValue: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageLimit?: number;
  usageCount: number;
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  isSingleUse: boolean;
}

export interface AppliedDiscount {
  type: "promotion" | "coupon";
  id: number;
  name: string;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
  maxDiscountAmount?: number;
}
