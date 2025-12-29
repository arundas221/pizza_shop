"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  LogIn,
  Tag,
} from "lucide-react";
import { useRouter } from "next/navigation";
import useCartStore from "@/stores/cartStore";
import getUserSession from "@/actions/auth/getUserSession";
import type { StrapiUser } from "@/lib/strapi";
import createOrder from "@/actions/orders/create-order";
import { getActivePromotions } from "@/actions/promotions/getActivePromotions";
import { calculateDiscount } from "@/actions/promotions/calculateDiscount";
import CouponInput from "@/components/promotions/CouponInput";
import type { IPromotion } from "@/types/promotion";

export default function CartPage() {
  const router = useRouter();
  const cartItems = useCartStore((state) => state.cart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const appliedCoupon = useCartStore((state) => state.appliedCoupon);
  const setDiscounts = useCartStore((state) => state.setDiscounts);

  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<StrapiUser | null>(null);
  const [promotions, setPromotions] = useState<IPromotion[]>([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedDiscounts, setAppliedDiscounts] = useState<any[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    async function fetchUser() {
      try {
        setIsLoading(true);
        const userData = await getUserSession();
        if (userData) setUser(userData);
        setIsLoading(false);
      } catch (error) {
        console.error({ error });
        setUser(null);
        setIsLoading(false);
      }
    }
    fetchUser();
  }, []);

  // Fetch active promotions
  useEffect(() => {
    async function fetchPromotions() {
      try {
        const activePromos = await getActivePromotions();
        setPromotions(activePromos);
      } catch (error) {
        console.error("Error fetching promotions:", error);
      }
    }
    fetchPromotions();
  }, []);

  // Calculate discounts whenever cart or promotions change
  useEffect(() => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    if (subtotal > 0 && promotions.length > 0) {
      const cartItemsForDiscount = cartItems.map((item) => ({
        id: item.id,
        price: item.price,
        quantity: item.quantity,
      }));

      const discountResult = calculateDiscount(
        subtotal,
        cartItemsForDiscount,
        promotions,
        appliedCoupon || undefined
      );

      setDiscountAmount(discountResult.discountAmount);
      setAppliedDiscounts(discountResult.appliedDiscounts);
      setDiscounts(discountResult.appliedDiscounts, discountResult.discountAmount);
    } else if (appliedCoupon && subtotal > 0) {
      // Only coupon applied, no promotions
      const cartItemsForDiscount = cartItems.map((item) => ({
        id: item.id,
        price: item.price,
        quantity: item.quantity,
      }));

      const discountResult = calculateDiscount(
        subtotal,
        cartItemsForDiscount,
        [],
        appliedCoupon
      );

      setDiscountAmount(discountResult.discountAmount);
      setAppliedDiscounts(discountResult.appliedDiscounts);
      setDiscounts(discountResult.appliedDiscounts, discountResult.discountAmount);
    } else {
      setDiscountAmount(0);
      setAppliedDiscounts([]);
      setDiscounts([], 0);
    }
  }, [cartItems, promotions, appliedCoupon, setDiscounts]);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const tax = (subtotal - discountAmount) * 0.1; // Tax on discounted amount
  const total = subtotal - discountAmount + tax;
  const createOrderAndCheckout = async () => {
    try {
      if (cartItems.length === 0) {
        alert('Your cart is empty!');
        return;
      }

      // Get customer name from user or default
      const customerName = user?.username || user?.email || 'Guest Customer';
      const customerEmail = user?.email;

      const orderData = {
        cartItems: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        subtotal,
        tax,
        total,
        discountAmount,
        appliedCoupon: appliedCoupon?.code,
        appliedPromotions: appliedDiscounts
          .filter((d) => d.type === "promotion")
          .map((d) => ({ id: d.id, name: d.name })),
        customerName,
        customerEmail,
      };

      console.log('Sending order data:', orderData);

      const url = await createOrder(orderData);
      clearCart();
      router.push(url);
    } catch (error) {
      console.error('Checkout Error:', error);
      alert('Failed to process order. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50/30 via-orange-50/20 to-yellow-50/30 dark:from-red-950/10 dark:via-orange-950/10 dark:to-yellow-950/10">
      {/* Background pattern */}
      <div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f59e0b" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")] opacity-30'></div>

      <div className="relative max-w-4xl mx-auto p-4 sm:p-8">
        <div className="text-center mb-6 sm:mb-8 lg:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-3 sm:mb-4 leading-tight px-4">
            <span className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
              Your Pizza Cart 🍕
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 px-4">
            Ready to satisfy your cravings?
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-orange-200/50 dark:border-orange-800/50">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-200 border-t-orange-500 mx-auto mb-4"></div>
              <p className="text-lg font-semibold bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                Loading your delicious cart...
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-4 sm:space-y-6">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-lg border border-orange-200/50 dark:border-orange-800/50 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 hover:border-orange-300 dark:hover:border-orange-600"
                >
                  {/* Mobile Layout */}
                  <div className="flex flex-col space-y-4 sm:hidden">
                    <div className="flex items-center space-x-3">
                      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 p-2 flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 object-cover rounded-lg"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-bold bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent truncate mb-1">
                          {item.name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 font-semibold text-base">
                          ${item?.price?.toFixed(2)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-xl transition-all duration-200 cursor-pointer h-9 w-9 flex-shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Mobile Quantity Controls */}
                    <div className="flex items-center justify-center">
                      <div className="flex items-center space-x-4 bg-orange-50 dark:bg-orange-950/30 rounded-2xl p-3">
                        <Button
                          size="icon"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white cursor-pointer h-10 w-10 rounded-xl"
                        >
                          <Minus className="h-5 w-5" />
                        </Button>
                        <div className="text-center min-w-[3rem]">
                          <span className="text-xl font-bold text-gray-800 dark:text-gray-200">
                            {item.quantity}
                          </span>
                        </div>
                        <Button
                          size="icon"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white cursor-pointer h-10 w-10 rounded-xl"
                        >
                          <Plus className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>

                    {/* Mobile Item Total */}
                    <div className="flex justify-between items-center pt-2 border-t border-orange-200 dark:border-orange-700">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">
                        Item Total:
                      </span>
                      <span className="text-lg font-bold bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden sm:flex sm:items-center sm:space-x-4">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 p-2">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-xl"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent line-clamp-1 mb-1">
                          {item.name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 font-semibold">
                          ${item?.price?.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-3 bg-orange-50 dark:bg-orange-950/30 rounded-2xl p-2">
                        <Button
                          size="icon"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white cursor-pointer h-8 w-8 rounded-xl"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <Input
                          type="number"
                          min="0"
                          value={item.quantity}
                          onChange={(e) =>
                            updateQuantity(item.id, parseInt(e.target.value))
                          }
                          className="w-16 text-center border-orange-200 dark:border-orange-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm font-bold text-gray-800 dark:text-gray-200 rounded-xl"
                        />
                        <Button
                          size="icon"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white cursor-pointer h-8 w-8 rounded-xl"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-2xl transition-all duration-200 cursor-pointer h-10 w-10"
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl border border-orange-200/50 dark:border-orange-800/50 p-4 sm:p-6 lg:p-8 mt-6 sm:mt-8">
              <div className="text-center mb-4 sm:mb-6">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-black mb-2">
                  <span className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                    Order Summary 🧾
                  </span>
                </h2>
                <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base">
                  Your delicious order details
                </p>
              </div>

              {/* Coupon Input */}
              <div className="mb-4 sm:mb-6">
                <CouponInput />
              </div>

              {/* Applied Discounts */}
              {appliedDiscounts.length > 0 && (
                <div className="mb-4 sm:mb-6 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    <Tag className="h-4 w-4 text-green-600" />
                    Applied Discounts:
                  </div>
                  {appliedDiscounts.map((discount, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-2 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800"
                    >
                      <span className="text-sm text-green-800 dark:text-green-300">
                        {discount.name}
                      </span>
                      <span className="text-sm font-bold text-green-700 dark:text-green-400">
                        -${discount.discountAmount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                <div className="flex justify-between items-center p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20">
                  <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm sm:text-base">
                    Subtotal
                  </span>
                  <span className="font-bold text-gray-800 dark:text-gray-200 text-sm sm:text-base">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between items-center p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border border-green-200 dark:border-green-800">
                    <span className="font-semibold text-green-700 dark:text-green-300 text-sm sm:text-base flex items-center gap-2">
                      <Tag className="h-4 w-4" />
                      Discount
                    </span>
                    <span className="font-bold text-green-700 dark:text-green-300 text-sm sm:text-base">
                      -${discountAmount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20">
                  <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm sm:text-base">
                    Tax
                  </span>
                  <span className="font-bold text-gray-800 dark:text-gray-200 text-sm sm:text-base">
                    ${tax.toFixed(2)}
                  </span>
                </div>
                <div className="border-t-2 border-orange-200 dark:border-orange-700 my-3 sm:my-4"></div>
                <div className="flex justify-between items-center p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-red-100 via-orange-100 to-yellow-100 dark:from-red-950/30 dark:via-orange-950/30 dark:to-yellow-950/30 border border-orange-300 dark:border-orange-600">
                  <span className="text-base sm:text-lg font-black text-gray-800 dark:text-gray-200">
                    Total
                  </span>
                  <span className="text-lg sm:text-xl font-black bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>
              {user ? (
                <Button
                  className="w-full h-12 sm:h-14 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white font-bold text-base sm:text-lg rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                  disabled={!cartItems.length}
                  onClick={createOrderAndCheckout}
                >
                  <CreditCard className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                  <span className="hidden xs:inline">Proceed to </span>Checkout
                  🍕
                </Button>
              ) : (
                <Button
                  className="w-full h-12 sm:h-14 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white font-bold text-base sm:text-lg rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02] cursor-pointer"
                  onClick={() => router.push("/auth?type=login")}
                >
                  <LogIn className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                  <span className="hidden xs:inline">Login to </span>Order Pizza
                  🍕
                </Button>
              )}
            </div>
          </>
        )}

        {!isLoading && cartItems.length === 0 && (
          <div className="text-center py-8 sm:py-12 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl border border-orange-200/50 dark:border-orange-800/50 p-6 sm:p-8 mt-4">
            <div className="mb-4 sm:mb-6">
              <ShoppingCart className="mx-auto h-16 w-16 sm:h-20 sm:w-20 text-orange-400 mb-3 sm:mb-4" />
              <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">🍕</div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black mb-3 sm:mb-4">
              <span className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                Your pizza cart is empty!
              </span>
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-6 sm:mb-8 max-w-md mx-auto px-4">
              Looks like you haven&apos;t added any delicious pizzas to your
              cart yet. Time to fix that!
            </p>
            <Button
              className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white font-bold text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 cursor-pointer"
              onClick={() => router.push("/")}
            >
              <span className="sm:hidden">Shop Pizza! 🍕</span>
              <span className="hidden sm:inline">
                Start Shopping for Pizza! 🍕
              </span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
