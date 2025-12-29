"use client";

import { useEffect, useState } from "react";
import { getFlashSales } from "@/actions/promotions/getActivePromotions";
import type { IPromotion } from "@/types/promotion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function PromotionBanner() {
  const [flashSales, setFlashSales] = useState<IPromotion[]>([]);
  const [timeRemaining, setTimeRemaining] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    async function loadFlashSales() {
      const sales = await getFlashSales();
      setFlashSales(sales);

      if (sales.length > 0) {
        const endDate = new Date(sales[0].endDate);
        updateCountdown(endDate);
        const interval = setInterval(() => updateCountdown(endDate), 1000);
        return () => clearInterval(interval);
      }
    }
    loadFlashSales();
  }, []);

  function updateCountdown(endDate: Date) {
    const now = new Date();
    const diff = endDate.getTime() - now.getTime();

    if (diff <= 0) {
      setTimeRemaining(null);
      return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    setTimeRemaining({ hours, minutes, seconds });
  }

  if (flashSales.length === 0 || !timeRemaining) return null;

  const sale = flashSales[0];

  return (
    <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-4 rounded-lg mb-4">
      <div className="flex items-center justify-between">
        <div>
          <Badge variant="secondary" className="mb-2">
            Flash Sale
          </Badge>
          <h3 className="text-xl font-bold">{sale.title}</h3>
          <p className="text-sm opacity-90">{sale.description}</p>
        </div>
        <div className="text-center">
          <p className="text-sm mb-1">Ends in:</p>
          <div className="flex gap-2">
            <div className="bg-white/20 px-3 py-2 rounded">
              <div className="text-2xl font-bold">
                {String(timeRemaining.hours).padStart(2, "0")}
              </div>
              <div className="text-xs">Hours</div>
            </div>
            <div className="bg-white/20 px-3 py-2 rounded">
              <div className="text-2xl font-bold">
                {String(timeRemaining.minutes).padStart(2, "0")}
              </div>
              <div className="text-xs">Minutes</div>
            </div>
            <div className="bg-white/20 px-3 py-2 rounded">
              <div className="text-2xl font-bold">
                {String(timeRemaining.seconds).padStart(2, "0")}
              </div>
              <div className="text-xs">Seconds</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
