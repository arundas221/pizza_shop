"use server";

import { strapiClient } from "@/lib/strapi";

/**
 * Updates order with payment information
 */
export async function updateOrderPayment(
  orderId: number,
  paymentStatus: "paid" | "failed",
  paymentIntentId: string,
  orderStatus?: "confirmed" | "pending"
) {
  try {
    const updateData: any = {
      paymentStatus,
      paymentIntentId,
    };

    if (orderStatus) {
      updateData.orderStatus = orderStatus;
    }

    const response = await strapiClient.updateOrder(orderId, updateData);

    if (response?.error) {
      console.error("Error updating order:", response.error);
      return { success: false, error: response.error.message };
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating order payment:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

