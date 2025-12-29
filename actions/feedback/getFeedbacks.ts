"use server";

import { strapiClient } from "@/lib/strapi";

export interface Feedback {
  id: number;
  customerName: string;
  customerEmail?: string;
  rating: number;
  feedbackText: string;
  category?: string;
  isApproved: boolean;
  isFeatured: boolean;
  createdAt: string;
}

export async function getFeedbacks(params?: {
  category?: string;
  featuredOnly?: boolean;
  rating?: number;
  sort?: string;
  limit?: number;
}): Promise<Feedback[]> {
  try {
    const filters: Record<string, any> = {
      isApproved: { $eq: true }, // Only show approved feedbacks
    };

    if (params?.category) {
      filters.category = { $eq: params.category };
    }

    if (params?.featuredOnly) {
      filters.isFeatured = { $eq: true };
    }

    if (params?.rating) {
      filters.rating = { $eq: params.rating };
    }

    const response = await strapiClient.getFeedbacks({
      filters,
      sort: params?.sort || "createdAt:desc",
    });

    if (response?.error) {
      console.error("Error fetching feedbacks:", response.error);
      return [];
    }

    const feedbacks = response.data || [];
    const feedbacksArray = Array.isArray(feedbacks) ? feedbacks : [feedbacks];

    const mappedFeedbacks = feedbacksArray.map((feedback: any) => {
      const feedbackData = feedback.attributes || feedback;
      return {
        id: feedback.id || feedbackData.id,
        customerName: feedbackData.customerName,
        customerEmail: feedbackData.customerEmail,
        rating: feedbackData.rating,
        feedbackText: feedbackData.feedbackText,
        category: feedbackData.category,
        isApproved: feedbackData.isApproved,
        isFeatured: feedbackData.isFeatured,
        createdAt: feedbackData.createdAt || feedbackData.createdAt,
      };
    });

    // Apply limit if specified
    if (params?.limit) {
      return mappedFeedbacks.slice(0, params.limit);
    }

    return mappedFeedbacks;
  } catch (error) {
    console.error("Error fetching feedbacks:", error);
    return [];
  }
}

export async function getFeedbackStats(): Promise<{
  averageRating: number;
  totalFeedbacks: number;
  ratingDistribution: Record<number, number>;
}> {
  try {
    const feedbacks = await getFeedbacks();

    if (feedbacks.length === 0) {
      return {
        averageRating: 0,
        totalFeedbacks: 0,
        ratingDistribution: {},
      };
    }

    const totalRating = feedbacks.reduce((sum, f) => sum + f.rating, 0);
    const averageRating = totalRating / feedbacks.length;

    const ratingDistribution: Record<number, number> = {};
    feedbacks.forEach((f) => {
      ratingDistribution[f.rating] = (ratingDistribution[f.rating] || 0) + 1;
    });

    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalFeedbacks: feedbacks.length,
      ratingDistribution,
    };
  } catch (error) {
    console.error("Error calculating feedback stats:", error);
    return {
      averageRating: 0,
      totalFeedbacks: 0,
      ratingDistribution: {},
    };
  }
}
