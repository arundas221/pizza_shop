"use client";

import { useState } from "react";
import { validateCoupon } from "@/actions/promotions/validateCoupon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import useCartStore from "@/stores/cartStore";

export default function CouponInput() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const { cart, appliedCoupon, applyCoupon, removeCoupon } = useCartStore();

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  async function handleApplyCoupon() {
    if (!code.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }

    setLoading(true);
    try {
      const result = await validateCoupon(code, subtotal);

      if (result.success && result.coupon) {
        applyCoupon(result.coupon);
        toast.success(result.message);
        setCode("");
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to apply coupon");
    } finally {
      setLoading(false);
    }
  }

  if (appliedCoupon) {
    return (
      <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded">
        <div>
          <p className="text-sm font-medium text-green-800">
            Coupon Applied: {appliedCoupon.code}
          </p>
          <p className="text-xs text-green-600">
            {appliedCoupon.discountType === "percentage"
              ? `${appliedCoupon.discountValue}% off`
              : `$${appliedCoupon.discountValue} off`}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={removeCoupon}>
          Remove
        </Button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Input
        placeholder="Enter coupon code"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        onKeyPress={(e) => e.key === "Enter" && handleApplyCoupon()}
      />
      <Button onClick={handleApplyCoupon} disabled={loading}>
        Apply
      </Button>
    </div>
  );
}
