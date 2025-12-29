"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { faqs, helpCategories } from "@/data/help-center";
import {
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from "lucide-react";


export default function HelpCenterPage() {
	const [searchQuery, setSearchQuery] = useState('');
	const [openFaq, setOpenFaq] = useState<number | null>(null);
	const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

	const filteredFaqs = faqs.filter((faq) => {
		const matchesSearch = 
			faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
			faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
		const matchesCategory = !selectedCategory || faq.category === selectedCategory;
		return matchesSearch && matchesCategory;
	})

	const toggleFaq = (id: number) => {
		setOpenFaq((prev) => (prev === id ? null : id));
	}
	
	return (
    <div className='min-h-screen bg-gradient-to-br from-red-50/30 via-orange-50/20 to-yellow-50/30 dark:from-red-950/10 dark:via-orange-950/10 dark:to-yellow-950/10'>
      {/* Header Section */}
      <section className='relative overflow-hidden bg-gradient-to-br from-red-600/10 via-orange-500/10 to-yellow-500/10 dark:from-red-900/20 dark:via-orange-900/20 dark:to-yellow-900/20'>
        <div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f59e0b" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")] opacity-30'></div>

        <div className='relative container mx-auto px-4 py-12 sm:py-16 lg:py-20'>
          <div className='text-center space-y-4'>
            <div className='inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-2xl sm:rounded-3xl mb-4 shadow-lg'>
              <HelpCircle className='w-8 h-8 sm:w-10 sm:h-10 text-white' />
            </div>
            <h1 className='text-4xl sm:text-5xl lg:text-6xl font-black leading-tight'>
              <span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
                Help Center
              </span>
            </h1>
            <p className='text-lg sm:text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed'>
              Find answers to common questions or get in touch with our support team
            </p>
            <div className='w-32 h-1 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mx-auto rounded-full mt-4'></div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className='container mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-8'>
        <div className='max-w-3xl mx-auto'>
          <div className='relative'>
            <Search className='absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400' />
            <Input
              type='text'
              placeholder='Search for help...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='h-14 sm:h-16 pl-12 pr-4 rounded-2xl border-gray-300 dark:border-gray-700 focus:border-orange-500 focus:ring-orange-500/20 text-base sm:text-lg shadow-lg'
            />
          </div>
        </div>
      </section>

      {/* Quick Help Categories */}
      <section className='container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16'>
        <h2 className='text-2xl sm:text-3xl font-black mb-8 text-center'>
          <span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
            Browse by Category
          </span>
        </h2>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {helpCategories.map((category, index) => {
            const Icon = category.icon;
            const isSelected = selectedCategory === category.title.toLowerCase();
            return (
              <button
                key={index}
                onClick={() =>
                  setSelectedCategory(
                    isSelected ? null : category.title.toLowerCase()
                  )
                }
                className={`bg-white dark:bg-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg border transition-all duration-200 hover:shadow-xl hover:-translate-y-1 ${
                  isSelected
                    ? 'border-orange-500 ring-2 ring-orange-500/20'
                    : 'border-gray-100 dark:border-gray-800'
                }`}
              >
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 bg-${category.color}-100 dark:bg-${category.color}-900/30 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4`}
                >
                  <Icon
                    className={`w-6 h-6 sm:w-7 sm:h-7 text-${category.color}-600 dark:text-${category.color}-400`}
                  />
                </div>
                <h3 className='font-bold text-lg sm:text-xl text-gray-900 dark:text-gray-100 mb-2'>
                  {category.title}
                </h3>
                <p className='text-gray-600 dark:text-gray-400 text-sm sm:text-base mb-3'>
                  {category.description}
                </p>
                <p className='text-xs sm:text-sm text-gray-500 dark:text-gray-500'>
                  {category.count} articles
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* FAQs Section */}
      <section className='container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16'>
        <div className='max-w-4xl mx-auto'>
          <h2 className='text-2xl sm:text-3xl font-black mb-8 text-center'>
            <span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
              Frequently Asked Questions
            </span>
          </h2>

          {filteredFaqs.length === 0 ? (
            <div className='text-center py-12'>
              <HelpCircle className='w-16 h-16 text-gray-400 mx-auto mb-4' />
              <p className='text-gray-600 dark:text-gray-400 text-lg'>
                No results found. Try a different search term.
              </p>
            </div>
          ) : (
            <div className='space-y-4'>
              {filteredFaqs.map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <div
                    key={faq.id}
                    className='bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-200 hover:shadow-xl'
                  >
                    <button
                      onClick={() => toggleFaq(faq.id)}
                      className='w-full p-6 sm:p-8 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors'
                    >
                      <h3 className='font-bold text-lg sm:text-xl text-gray-900 dark:text-gray-100 pr-4 flex-1'>
                        {faq.question}
                      </h3>
                      {isOpen ? (
                        <ChevronUp className='w-5 h-5 sm:w-6 sm:h-6 text-orange-600 dark:text-orange-400 flex-shrink-0' />
                      ) : (
                        <ChevronDown className='w-5 h-5 sm:w-6 sm:h-6 text-gray-400 flex-shrink-0' />
                      )}
                    </button>
                    {isOpen && (
                      <div className='px-6 sm:px-8 pb-6 sm:pb-8'>
                        <div className='pt-4 border-t border-gray-200 dark:border-gray-700'>
                          <p className='text-gray-600 dark:text-gray-300 leading-relaxed text-base sm:text-lg'>
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Still Need Help Section */}
      <section className='container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16'>
        <div className='max-w-4xl mx-auto bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-3xl p-8 sm:p-12 text-center text-white shadow-2xl'>
          <h2 className='text-2xl sm:text-3xl lg:text-4xl font-black mb-4'>
            Still Need Help?
          </h2>
          <p className='text-lg sm:text-xl mb-8 opacity-90'>
            Our support team is here to assist you 24/7
          </p>
          <div className='flex flex-col sm:flex-row gap-4 justify-center'>
            <Link href='/contact-us'>
              <Button
                size='lg'
                className='bg-white text-orange-600 hover:bg-gray-100 font-bold h-12 sm:h-14 px-6 sm:px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105'
              >
                <MessageSquare className='w-5 h-5 mr-2' />
                Contact Support
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
