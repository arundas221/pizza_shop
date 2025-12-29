"use server";

/**
 * Mock Payment System for Learning
 * 
 * This simulates a payment gateway (like Stripe/Razorpay) for educational purposes.
 * It demonstrates the payment flow without requiring a real payment service.
 */

export interface MockPaymentRequest {
  orderId: number;
  amount: number;
  currency?: string;
  customerEmail?: string;
}

export interface MockPaymentResponse {
  success: boolean;
  paymentId: string;
  status: 'pending' | 'processing' | 'succeeded' | 'failed';
  message: string;
  paymentUrl?: string;
}

/**
 * Creates a mock payment session
 * Simulates creating a payment intent/session
 */
export async function createMockPaymentSession(
  request: MockPaymentRequest
): Promise<MockPaymentResponse> {
  // Simulate API delay (like real payment gateways)
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Generate a mock payment ID
  const paymentId = `mock_pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  return {
    success: true,
    paymentId,
    status: 'pending',
    message: 'Payment session created successfully',
    paymentUrl: `/payment/process?paymentId=${paymentId}&orderId=${request.orderId}`,
  };
}

/**
 * Processes a mock payment
 * Simulates the actual payment processing
 */
export async function processMockPayment(
  paymentId: string,
  orderId: number,
  cardNumber: string,
  shouldSucceed: boolean = true
): Promise<MockPaymentResponse> {
  // Simulate processing delay (like real payment gateways)
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Validate card number (basic validation for learning)
  const cleanCardNumber = cardNumber.replace(/\s/g, '');
  
  // Simulate different scenarios based on card number
  let success = shouldSucceed;
  let status: 'succeeded' | 'failed' = 'succeeded';
  let message = 'Payment processed successfully!';

  // Special test card numbers for learning
  if (cleanCardNumber === '4000000000000002') {
    // Simulate declined card
    success = false;
    status = 'failed';
    message = 'Card declined. Please use a different payment method.';
  } else if (cleanCardNumber === '4000000000009995') {
    // Simulate insufficient funds
    success = false;
    status = 'failed';
    message = 'Insufficient funds. Please check your account balance.';
  } else if (cleanCardNumber.length < 13 || cleanCardNumber.length > 19) {
    // Invalid card number length
    success = false;
    status = 'failed';
    message = 'Invalid card number. Please check and try again.';
  } else if (!/^\d+$/.test(cleanCardNumber)) {
    // Non-numeric characters
    success = false;
    status = 'failed';
    message = 'Card number must contain only digits.';
  }

  return {
    success,
    paymentId,
    status: success ? 'succeeded' : 'failed',
    message,
  };
}

/**
 * Test card numbers for learning:
 * 
 * Success cards:
 * - 4242 4242 4242 4242 (Visa - Always succeeds)
 * - 5555 5555 5555 4444 (Mastercard - Always succeeds)
 * - 3782 822463 10005 (Amex - Always succeeds)
 * 
 * Failure cards:
 * - 4000 0000 0000 0002 (Card declined)
 * - 4000 0000 0000 9995 (Insufficient funds)
 * 
 * Any other valid card number will succeed by default
 */

