"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Lock, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { processMockPayment } from "@/actions/payments/mock-payment";
import { updateOrderPayment } from "@/actions/orders/update-order-payment";

export default function PaymentProcessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const paymentId = searchParams.get("paymentId");
  const orderId = searchParams.get("orderId");
  
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "success" | "failed">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // Format card number with spaces
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, "");
    const formatted = cleaned.match(/.{1,4}/g)?.join(" ") || cleaned;
    return formatted.slice(0, 19); // Max 16 digits + 3 spaces
  };

  // Format expiry date (MM/YY)
  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiryDate(e.target.value);
    setExpiryDate(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!paymentId || !orderId) {
      setErrorMessage("Missing payment or order information");
      return;
    }

    setIsProcessing(true);
    setPaymentStatus("idle");
    setErrorMessage("");

    try {
      // Process the mock payment
      const result = await processMockPayment(
        paymentId,
        parseInt(orderId),
        cardNumber.replace(/\s/g, "")
      );

      if (result.success) {
        setPaymentStatus("success");
        
        // Update order in Strapi with payment status
        await updateOrderPayment(
          parseInt(orderId),
          "paid",
          result.paymentId,
          "confirmed"
        );

        // Redirect to success page after 2 seconds
        setTimeout(() => {
          router.push(`/orders/success?orderId=${orderId}`);
        }, 2000);
      } else {
        setPaymentStatus("failed");
        setErrorMessage(result.message);
        
        // Update order with failed payment
        await updateOrderPayment(
          parseInt(orderId),
          "failed",
          result.paymentId
        );
      }
    } catch (error) {
      setPaymentStatus("failed");
      setErrorMessage(
        error instanceof Error ? error.message : "Payment processing failed"
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (!paymentId || !orderId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Invalid Payment Link</h2>
          <p className="text-gray-600 mb-4">
            The payment link is missing required information.
          </p>
          <Button onClick={() => router.push("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50/30 via-orange-50/20 to-yellow-50/30 dark:from-red-950/10 dark:via-orange-950/10 dark:to-yellow-950/10 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-orange-200/50 dark:border-orange-800/50 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-100 to-green-50 dark:from-green-900/30 dark:to-green-950/20 rounded-full mb-4 border-4 border-green-200 dark:border-green-700">
            <Lock className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-3xl font-black mb-2">
            <span className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
              YammyPizza Payment
            </span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Payment To YammyPizza
          </p>
        </div>

        {paymentStatus === "success" ? (
          <div className="text-center py-8">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2 text-green-600">
              Payment Successful! 🎉
            </h2>
            <p className="text-gray-600 mb-4">
              Your order has been confirmed. Redirecting...
            </p>
          </div>
        ) : paymentStatus === "failed" ? (
          <div className="text-center py-8">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2 text-red-600">
              Payment Failed
            </h2>
            <p className="text-gray-600 mb-4">{errorMessage}</p>
            <Button
              onClick={() => {
                setPaymentStatus("idle");
                setErrorMessage("");
              }}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="cardholder" className="text-sm font-semibold">
                Cardholder Name
              </Label>
              <Input
                id="cardholder"
                type="text"
                placeholder="John Doe"
                value={cardholderName}
                onChange={(e) => setCardholderName(e.target.value)}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="cardNumber" className="text-sm font-semibold">
                Card Number
              </Label>
              <div className="relative mt-1">
                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  id="cardNumber"
                  type="text"
                  placeholder="4242 4242 4242 4242"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  maxLength={19}
                  required
                  className="pl-10"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Test card: 4242 4242 4242 4242 (success) or 4000 0000 0000 0002
                (decline)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="expiry" className="text-sm font-semibold">
                  Expiry Date
                </Label>
                <Input
                  id="expiry"
                  type="text"
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={handleExpiryChange}
                  maxLength={5}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cvv" className="text-sm font-semibold">
                  CVV
                </Label>
                <Input
                  id="cvv"
                  type="text"
                  placeholder="123"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  maxLength={4}
                  required
                  className="mt-1"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {errorMessage}
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isProcessing}
              className="w-full bg-gradient-to-r from-orange-500 via-red-500 to-orange-500 hover:from-orange-600 hover:via-red-600 hover:to-orange-600 text-white font-bold py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5 mr-2" />
                  Pay Now
                </>
              )}
            </Button>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                🔒 This is a mock payment system. No real charges will be made.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

