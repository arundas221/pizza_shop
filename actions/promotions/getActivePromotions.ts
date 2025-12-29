"use server";

import { strapiClient } from "@/lib/strapi";
import type { IPromotion } from "@/types/promotion";

function transformPromotion(promotion: any): IPromotion {
  const now = new Date();
  const startDate = new Date(
    promotion.StartDate || promotion.attributes?.StartDate
  );
  const endDate = new Date(promotion.EndDate || promotion.attributes?.EndDate);

  // Check if promotion is currently active
  const isCurrentlyActive =
    promotion.IsActive !== false && now >= startDate && now <= endDate;

  // Handle image
  let imageUrl: string | undefined;
  let imageAlt: string | undefined;

  const imageData = promotion.Image || promotion.attributes?.Image;
  if (imageData?.data?.attributes?.url) {
    imageUrl = imageData.data.attributes.url;
    imageAlt = imageData.data.attributes.alternativeText;
  }

  const fullImageUrl = imageUrl
    ? imageUrl.startsWith("http")
      ? imageUrl
      : `${process.env.STRAPI_URL || "http://localhost:1337"}${imageUrl}`
    : undefined;

  // Handle products
  const products =
    promotion.Products?.data || promotion.attributes?.Products?.data || [];

  return {
    id: promotion.id,
    title: promotion.Title || promotion.attributes?.Title,
    description: promotion.Description || promotion.attributes?.Description,
    promotionType: (promotion.PromotionType ||
      promotion.attributes?.PromotionType) as any,
    discountType: (promotion.DiscountType ||
      promotion.attributes?.DiscountType) as any,
    discountValue: parseFloat(
      promotion.DiscountValue || promotion.attributes?.DiscountValue || "0"
    ),
    startDate: promotion.StartDate || promotion.attributes?.StartDate,
    endDate: promotion.EndDate || promotion.attributes?.EndDate,
    isActive: isCurrentlyActive,
    products: products.map((p: any) => ({
      id: p.id,
      name: p.Title || p.attributes?.Title,
    })),
    minPurchaseAmount:
      promotion.MinPurchaseAmount || promotion.attributes?.MinPurchaseAmount,
    maxDiscountAmount:
      promotion.MaxDiscountAmount || promotion.attributes?.MaxDiscountAmount,
    happyHourStart:
      promotion.HappyHourStart || promotion.attributes?.HappyHourStart,
    happyHourEnd: promotion.HappyHourEnd || promotion.attributes?.HappyHourEnd,
    image: fullImageUrl
      ? { url: fullImageUrl, alternativeText: imageAlt }
      : undefined,
  };
}

export async function getActivePromotions(
  type?: "daily_deal" | "combo_offer" | "flash_sale" | "bogo" | "happy_hour"
): Promise<IPromotion[]> {
  try {
    const now = new Date().toISOString();

    const filters: Record<string, any> = {
      IsActive: { $eq: true },
      StartDate: { $lte: now },
      EndDate: { $gte: now },
    };

    if (type) {
      filters.PromotionType = { $eq: type };
    }

    const response = await strapiClient.getPromotions({
      populate: "*",
      filters,
      sort: "createdAt:desc",
    });

    if (response?.error || !response?.data) {
      console.error("Error fetching promotions:", response?.error);
      return [];
    }

    const promotions = Array.isArray(response.data)
      ? response.data
      : [response.data];
    return promotions.map(transformPromotion);
  } catch (error) {
    console.error("Error fetching active promotions:", error);
    return [];
  }
}

export async function getDailyDeals(): Promise<IPromotion[]> {
  return getActivePromotions("daily_deal");
}

export async function getFlashSales(): Promise<IPromotion[]> {
  return getActivePromotions("flash_sale");
}

export async function getComboOffers(): Promise<IPromotion[]> {
  return getActivePromotions("combo_offer");
}

export async function getBOGOOffers(): Promise<IPromotion[]> {
  return getActivePromotions("bogo");
}

export async function getHappyHourPromotions(): Promise<IPromotion[]> {
  const promotions = await getActivePromotions("happy_hour");
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  // Filter by current time within happy hour range
  return promotions.filter((promo) => {
    if (!promo.happyHourStart || !promo.happyHourEnd) return false;
    return (
      currentTime >= promo.happyHourStart && currentTime <= promo.happyHourEnd
    );
  });
}
