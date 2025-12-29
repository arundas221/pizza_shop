import React from 'react';
import ProductCard from './productCard';
import { IProduct } from '@/types/product';

const ProductCatalog = ({
  title,
  products,
}: {
  title: string;
  products: IProduct[];
}) => {
  return (
    <section className='mb-16 sm:mb-20'>
      <div className='text-center mb-12 sm:mb-16'>
        <h2 className='text-3xl sm:text-4xl lg:text-5xl font-black mb-3 sm:mb-4'>
          <span className='bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 bg-clip-text text-transparent'>
            {title}
          </span>
        </h2>
        <div className='w-24 h-1 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mx-auto rounded-full'></div>
      </div>
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8'>
        {products?.map((product) => {
          try {
            // Product is already in the correct format from getCatalogWithProducts
            // Just ensure it has the required fields
            // Convert p_available string to boolean if needed
            const getAvailability = (): boolean => {
              if (product.isAvailable !== undefined) {
                return product.isAvailable;
              }
              if (product.attributeValues?.p_available !== undefined) {
                // p_available is a string in the type, convert to boolean
                const available = product.attributeValues.p_available;
                if (typeof available === 'string') {
                  return available.toLowerCase() === 'available' || available === 'true';
                }
                return Boolean(available);
              }
              return true;
            };

            const transformedProduct: IProduct = {
              id: product.id,
              name: product.name || product.attributeValues?.p_title?.value || 'Unnamed Product',
              description: product.description || product.attributeValues?.p_description?.value?.[0]?.htmlValue,
              price: product.price || product.attributeValues?.p_price?.value || 0,
              image: product.image || (product.attributeValues?.p_image?.value?.downloadLink
                ? { url: product.attributeValues.p_image.value.downloadLink }
                : undefined),
              isAvailable: getAvailability(),
              // Keep legacy fields for compatibility
              localizeInfos: product.localizeInfos || {
                title: product.name || product.attributeValues?.p_title?.value || 'Unnamed Product',
              },
              attributeValues: product.attributeValues || {
                p_title: { value: product.name || 'Unnamed Product' },
                p_description: { value: product.description ? [{ htmlValue: product.description }] : [] },
                p_price: { value: product.price || 0 },
                p_image: { value: { downloadLink: product.image?.url || '' } },
                p_available: product.isAvailable ? 'Available' : 'Unavailable',
              },
            };

            return (
              <ProductCard product={transformedProduct} key={product.id} />
            );
          } catch (error) {
            console.error('Error transforming product:', product, error);
            return null; // Skip problematic products
          }
        })}
      </div>
    </section>
  );
};

export default ProductCatalog;