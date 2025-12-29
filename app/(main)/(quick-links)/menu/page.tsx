'use client';

import { useState, useEffect } from 'react';
import { getAllProducts } from '@/actions/catalog/getAllProducts';
import ProductCatalog from '@/components/productCatalog';
import { IProduct } from '@/types/product';
import { Pizza } from 'lucide-react';

export default function MenuPage() {
	const [products, setProducts] = useState<IProduct[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const getData = async () => {
			try {
				const allProducts = await getAllProducts();

				if (allProducts?.length) {
					setProducts(allProducts);
				} else {
					console.warn('⚠️ No products found. Please check:');
				}
			} catch (error) {
				console.error('❌ Error fetching products:', error);
			} finally {
				setIsLoading(false);
			}
		};
		getData();
	}, []);

	return (
    <div className='min-h-screen bg-gradient-to-br from-red-50/30 via-orange-50/20 to-yellow-50/30 dark:from-red-950/10 dark:via-orange-950/10 dark:to-yellow-950/10'>
      {/* Header Section */}
      <section className='relative overflow-hidden bg-gradient-to-br from-red-600/10 via-orange-500/10 to-yellow-500/10 dark:from-red-900/20 dark:via-orange-900/20 dark:to-yellow-900/20'>
        <div className='absolute inset-0 bg-[url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23f59e0b" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")] opacity-30'></div>

        <div className='relative container mx-auto px-4 py-12 sm:py-16 lg:py-20'>
          <div className='text-center space-y-4'>
            <div className='inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-2xl sm:rounded-3xl mb-4 shadow-lg'>
              <Pizza className='w-8 h-8 sm:w-10 sm:h-10 text-white' />
            </div>
            <h1 className='text-4xl sm:text-5xl lg:text-6xl font-black leading-tight'>
              <span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
                Our Menu
              </span>
            </h1>
            <p className='text-lg sm:text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed'>
              Discover our delicious selection of authentic Indian pizzas, made fresh with premium ingredients
            </p>
            <div className='w-32 h-1 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mx-auto rounded-full mt-4'></div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <main className='container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16'>
        {isLoading && (
          <div className='flex flex-col justify-center items-center h-48 sm:h-64 space-y-4'>
            <div className='relative'>
              <div className='w-12 h-12 sm:w-16 sm:h-16 rounded-full border-4 border-orange-200 dark:border-orange-800'></div>
              <div className='absolute top-0 left-0 w-12 h-12 sm:w-16 sm:h-16 rounded-full border-4 border-red-500 border-t-transparent animate-spin'></div>
            </div>
            <p className='text-base sm:text-lg font-medium text-gray-600 dark:text-gray-300 text-center'>
              Loading delicious pizzas...
            </p>
          </div>
        )}

        {!isLoading && products.length > 0 && (
          <ProductCatalog title='Menu Items' products={products} />
        )}

        {!isLoading && products.length === 0 && (
          <div className='text-center py-16 sm:py-20'>
            <Pizza className='w-16 h-16 sm:w-20 sm:h-20 text-gray-400 mx-auto mb-4' />
            <h3 className='text-2xl sm:text-3xl font-bold text-gray-600 dark:text-gray-400 mb-2'>
              No Menu Items Available
            </h3>
            <p className='text-gray-500 dark:text-gray-500'>
              Check back soon for our delicious menu!
            </p>
          </div>
        )}
      </main>
    </div>
  );
}