import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AppliedDiscount, ICoupon } from "@/types/promotion";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface CartState {
  cart: CartItem[];
  appliedCoupon: ICoupon | null;
  appliedDiscounts: AppliedDiscount[];
  discountAmount: number;
  addToCart: (item: CartItem) => void;
  updateQuantity: (id: number, quantity: number) => void;
  removeItem: (id: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: ICoupon) => void;
  removeCoupon: () => void;
  setDiscounts: (discounts: AppliedDiscount[], discountAmount: number) => void;
}

const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],
      appliedCoupon: null,
      appliedDiscounts: [],
      discountAmount: 0,
      addToCart: (newItem: CartItem) => {
        const existingItem = get().cart.find((item) => item.id === newItem.id);
        if (existingItem) {
          set((state) => ({
            cart: state.cart.map((item) =>
              item.id === newItem.id
                ? { ...item, quantity: item.quantity + newItem.quantity }
                : item
            ),
          }));
        } else {
          set((state) => ({
            cart: [...state.cart, newItem],
          }));
        }
      },
      updateQuantity: (id: number, quantity: number) =>
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === id ? { ...item, quantity: Math.max(0, quantity) } : item
          ),
        })),
      removeItem: (id: number) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== id),
        })),
      clearCart: () => set({ 
        cart: [], 
        appliedCoupon: null,
        appliedDiscounts: [],
        discountAmount: 0,
      }),
      applyCoupon: (coupon: ICoupon) =>
        set({ appliedCoupon: coupon }),
      removeCoupon: () =>
        set({ appliedCoupon: null }),
      setDiscounts: (discounts: AppliedDiscount[], discountAmount: number) =>
        set({ appliedDiscounts: discounts, discountAmount }),
    }),
    { name: "cart-storage" }
  )
);

export default useCartStore;