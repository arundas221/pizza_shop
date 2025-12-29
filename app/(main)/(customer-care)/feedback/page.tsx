"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  MessageSquare,
  Star,
  Send,
  Filter,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Users,
} from "lucide-react";
import { createFeedback } from "@/actions/feedback/createFeedback";
import {
  getFeedbacks,
  getFeedbackStats,
  type Feedback,
} from "@/actions/feedback/getFeedbacks";

const categories = [
  "Food Quality",
  "Delivery",
  "Service",
  "Overall Experience",
];

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalFeedbacks: 0,
    ratingDistribution: {} as Record<number, number>,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    rating: 0,
    feedbackText: "",
    category: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [feedbacksData, statsData] = await Promise.all([
          getFeedbacks(),
          getFeedbackStats(),
        ]);
        setFeedbacks(feedbacksData);
        setStats(statsData);
      } catch (error) {
        console.error("Error loading feedbacks:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRatingClick = (rating: number) => {
    setFormData({ ...formData, rating });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.customerName ||
      !formData.feedbackText ||
      formData.rating === 0
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    const result = await createFeedback({
      customerName: formData.customerName,
      customerEmail: formData.customerEmail || undefined,
      rating: formData.rating,
      feedbackText: formData.feedbackText,
      category: formData.category || undefined,
    });

    if (result.success) {
      toast.success(result.message);
      setFormData({
        customerName: "",
        customerEmail: "",
        rating: 0,
        feedbackText: "",
        category: "",
      });
      setShowForm(false);
      const updatedFeedbacks = await getFeedbacks();
      setFeedbacks(updatedFeedbacks);
      const updatedStats = await getFeedbackStats();
      setStats(updatedStats);
    } else {
      toast.error(result.message);
    }
    setIsSubmitting(false);
  };

  const filteredFeedbacks = feedbacks.filter((feedback) => {
    const matchesCategory =
      selectedCategory === "all" || feedback.category === selectedCategory;
    const matchesRating =
      selectedRating === null || feedback.rating === selectedRating;
    return matchesCategory && matchesRating;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50/30 via-orange-50/20 to-yellow-50/30 dark:from-red-950/10 dark:via-orange-950/10 dark:to-yellow-950/10">
      {/* Header Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-red-600/10 via-orange-500/10 to-yellow-500/10 dark:from-red-900/20 dark:via-orange-900/20 dark:to-yellow-900/20">
        <div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f59e0b" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")] opacity-30'></div>

        <div className="relative container mx-auto px-4 py-12 sm:py-16 lg:py-20">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-2xl sm:rounded-3xl mb-4 shadow-lg">
              <MessageSquare className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight">
              <span className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                Customer Feedback
              </span>
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
              Share your experience and help us serve you better
            </p>
            <div className="w-32 h-1 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mx-auto rounded-full mt-4"></div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-800 text-center">
            <div className="flex items-center justify-center mb-2">
              <Star className="w-6 h-6 text-yellow-500 fill-current" />
              <span className="text-3xl font-black text-gray-900 dark:text-gray-100 ml-2">
                {stats.averageRating.toFixed(1)}
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-400">Average Rating</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-800 text-center">
            <Users className="w-6 h-6 text-orange-500 mx-auto mb-2" />
            <span className="text-3xl font-black text-gray-900 dark:text-gray-100 block">
              {stats.totalFeedbacks}
            </span>
            <p className="text-gray-600 dark:text-gray-400">Total Reviews</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-800 text-center">
            <TrendingUp className="w-6 h-6 text-red-500 mx-auto mb-2" />
            <span className="text-3xl font-black text-gray-900 dark:text-gray-100 block">
              {stats.totalFeedbacks > 0 ? "100%" : "0%"}
            </span>
            <p className="text-gray-600 dark:text-gray-400">Satisfaction</p>
          </div>
        </div>
      </section>

      {/* Submit Feedback Button */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-4xl mx-auto text-center">
          <Button
            onClick={() => setShowForm(!showForm)}
            className="h-12 sm:h-14 px-6 sm:px-8 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white font-bold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 border-0 text-base sm:text-lg"
          >
            {showForm ? (
              <>
                <ChevronUp className="w-5 h-5 mr-2" />
                Hide Feedback Form
              </>
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                Share Your Feedback
              </>
            )}
          </Button>
        </div>
      </section>

      {/* Feedback Form */}
      {showForm && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="max-w-2xl mx-auto bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 shadow-lg border border-gray-100 dark:border-gray-800">
            <h2 className="text-2xl sm:text-3xl font-black mb-6">
              <span className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                Share Your Experience
              </span>
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div className="space-y-2">
                <Label
                  htmlFor="customerName"
                  className="text-base font-semibold"
                >
                  Your Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="customerName"
                  name="customerName"
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="h-12 rounded-xl border-gray-300 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500/20"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label
                  htmlFor="customerEmail"
                  className="text-base font-semibold"
                >
                  Email (Optional)
                </Label>
                <Input
                  id="customerEmail"
                  name="customerEmail"
                  type="email"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className="h-12 rounded-xl border-gray-300 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500/20"
                />
              </div>

              {/* Rating */}
              <div className="space-y-2">
                <Label className="text-base font-semibold">
                  Rating <span className="text-red-500">*</span>
                </Label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingClick(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-8 h-8 sm:w-10 sm:h-10 transition-colors ${
                          star <= (hoveredRating || formData.rating)
                            ? "text-yellow-500 fill-current"
                            : "text-gray-300 dark:text-gray-600"
                        }`}
                      />
                    </button>
                  ))}
                  {formData.rating > 0 && (
                    <span className="ml-2 text-gray-600 dark:text-gray-400">
                      {formData.rating} out of 5
                    </span>
                  )}
                </div>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category" className="text-base font-semibold">
                  Category (Optional)
                </Label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full h-12 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent px-4 text-base focus:border-orange-500 focus:ring-orange-500/20 focus:ring-[3px] outline-none"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Feedback Text */}
              <div className="space-y-2">
                <Label
                  htmlFor="feedbackText"
                  className="text-base font-semibold"
                >
                  Your Feedback <span className="text-red-500">*</span>
                </Label>
                <textarea
                  id="feedbackText"
                  name="feedbackText"
                  required
                  value={formData.feedbackText}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Tell us about your experience..."
                  className="w-full min-h-[120px] rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent px-4 py-3 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-orange-500 focus-visible:ring-orange-500/20 focus-visible:ring-[3px] resize-none"
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 sm:h-14 rounded-xl bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 hover:from-red-600 hover:via-orange-600 hover:to-yellow-600 text-white font-bold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 border-0 text-base sm:text-lg"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    Submit Feedback
                  </>
                )}
              </Button>
            </form>
          </div>
        </section>
      )}

      {/* Filters */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-4xl mx-auto flex flex-wrap gap-4 items-center justify-center">
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              Filter:
            </span>
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-10 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 text-sm focus:border-orange-500 focus:ring-orange-500/20 outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={selectedRating || "all"}
            onChange={(e) =>
              setSelectedRating(
                e.target.value === "all" ? null : Number(e.target.value)
              )
            }
            className="h-10 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 text-sm focus:border-orange-500 focus:ring-orange-500/20 outline-none"
          >
            <option value="all">All Ratings</option>
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {rating} Stars
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Feedbacks List */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="max-w-4xl mx-auto">
          {isLoading ? (
            <div className="flex flex-col justify-center items-center h-48 space-y-4">
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-4 border-orange-200 dark:border-orange-800"></div>
                <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-4 border-red-500 border-t-transparent animate-spin"></div>
              </div>
              <p className="text-base font-medium text-gray-600 dark:text-gray-300">
                Loading feedbacks...
              </p>
            </div>
          ) : filteredFeedbacks.length === 0 ? (
            <div className="text-center py-16">
              <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                No feedbacks found. Be the first to share your experience!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredFeedbacks.map((feedback) => (
                <div
                  key={feedback.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-800 hover:shadow-xl transition-all duration-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">
                        {feedback.customerName}
                      </h3>
                      {feedback.category && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          {feedback.category}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= feedback.rating
                              ? "text-yellow-500 fill-current"
                              : "text-gray-300 dark:text-gray-600"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                    {feedback.feedbackText}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(feedback.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
