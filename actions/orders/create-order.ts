"use server";

import { strapiClient } from "@/lib/strapi";
import getUserSession from "@/actions/auth/getUserSession";
import { createMockPaymentSession } from "@/actions/payments/mock-payment";

interface OrderData {
  cartItems: Array<{
    id: number;
    name: string;
    price: number;
    quantity: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  discountAmount?: number;
  appliedCoupon?: string;
  appliedPromotions?: Array<{ id: number; name: string }>;
  customerName?: string;
  customerEmail?: string;
}

export default async function createOrder(
  orderData: OrderData
): Promise<string> {
  try {
    console.log("Order data being sent:", JSON.stringify(orderData, null, 2));

    // Get user session if available
    let userId: number | undefined;
    let customerEmail: string | undefined;
    let customerName: string | undefined;

    try {
      const user = await getUserSession();
      if (user) {
        userId = user.id;
        customerEmail = user.email;
        customerName = user.username || user.email;
      }
    } catch (error) {
      console.log("User not logged in, creating guest order");
    }

    // Use provided customer info or fallback to user info
    customerName = orderData.customerName || customerName || 'Guest Customer';
    customerEmail = orderData.customerEmail || customerEmail;

    // Create order items
    const orderItems = orderData.cartItems.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
      price: item.price,
      productName: item.name,
    }));

    // Create order in Strapi
    // Note: customerName is not in your Strapi Order schema, so we don't send it
    // If you need customerName, add it as a Text field to the Order content type in Strapi
    const orderResponse = await strapiClient.createOrder({
      userId,
      // customerName, // Not in Strapi schema - uncomment if you add it
      customerEmail,
      subtotal: orderData.subtotal,
      tax: orderData.tax,
      total: orderData.total,
      discountAmount: orderData.discountAmount || 0,
      appliedCoupon: orderData.appliedCoupon,
      appliedPromotions: orderData.appliedPromotions,
      orderStatus: 'pending',
      orderItems,
    });

    console.log("Created order response:", JSON.stringify(orderResponse, null, 2));

    if (orderResponse?.error) {
      const errorMsg = orderResponse.error.message || 'Unknown error';
      const errorDetails = (orderResponse.error as any).details || {};
      console.error('Strapi order creation error:', orderResponse.error);
      
      // Provide helpful error message
      if (orderResponse.error.status === 400) {
        const invalidKey = errorDetails.key || 'unknown field';
        throw new Error(
          `Order creation failed: ${errorMsg}\n\n` +
          `🔧 QUICK FIX:\n` +
          `The field "${invalidKey}" is not recognized by Strapi.\n\n` +
          `This usually means:\n` +
          `1. The Order content type doesn't exist in Strapi, OR\n` +
          `2. The field name doesn't match exactly (Strapi is case-sensitive!)\n\n` +
          `📖 See STRAPI_QUICK_FIX.md for step-by-step instructions.\n` +
          `📋 Or see STRAPI_ORDERS_SETUP.md for the full guide.\n\n` +
          (Object.keys(errorDetails).length > 0 ? `Error details: ${JSON.stringify(errorDetails)}` : '')
        );
      }
      throw new Error(`Order creation failed: ${errorMsg}`);
    }

    if (!orderResponse?.data) {
      throw new Error("Order creation was unsuccessful. Please check that the Order content type exists in Strapi.");
    }

    const order = orderResponse.data;
    const orderId = Array.isArray(order) ? order[0].id : order.id;

    // Create mock payment session (simulates Stripe/Razorpay)
    const paymentSession = await createMockPaymentSession({
      orderId,
      amount: orderData.total,
      currency: 'USD',
      customerEmail: customerEmail,
    });

    if (!paymentSession.success) {
      throw new Error('Failed to create payment session');
    }

    // Update order with payment session ID
    try {
      await strapiClient.updateOrder(orderId, {
        paymentIntentId: paymentSession.paymentId,
        paymentUrl: paymentSession.paymentUrl || undefined,
        paymentStatus: 'pending',
      });
    } catch (error) {
      console.error('Error updating order with payment info:', error);
      // Continue even if update fails
    }

    // Return payment URL (user will be redirected to payment page)
    return paymentSession.paymentUrl || `/orders/success?orderId=${orderId}`;

  } catch (err) {
    console.error("Error during order and payment processing:", err);
    throw new Error(
      `Order creation failed. ${
        err instanceof Error ? err.message : "Unknown error occurred."
      }`
    );
  }
}
