'use server';

import { strapiClient } from '@/lib/strapi';
import type { IProduct } from '@/types/product';

// Transform function - handles flat Strapi response structure
function transformProduct(product: any): IProduct {
	// Strapi returns flat structure: product.Title, product.Price, etc.
	// Not nested under attributes like: product.attributes.Title
	
	// Handle Image - can be null, object, or nested structure
	let imageUrl: string | undefined = undefined;
	let imageAlt: string | undefined = undefined;
	
	if (product.Image) {
		if (typeof product.Image === 'string') {
			imageUrl = product.Image;
		} else if (product.Image?.data?.attributes?.url) {
			imageUrl = product.Image.data.attributes.url;
			imageAlt = product.Image.data.attributes.alternativeText;
		} else if (product.Image?.url) {
			imageUrl = product.Image.url;
			imageAlt = product.Image.alternativeText;
		}
	}
	
	const fullImageUrl = imageUrl 
		? (imageUrl.startsWith('http') ? imageUrl : `${process.env.STRAPI_URL || 'http://localhost:1337'}${imageUrl}`)
		: undefined;

	// Handle Available field - it's an Enumeration with values: "Available" or "Out of Order"
	const available = product.Available || 'Out of Order';
	const isAvailable = available === 'Available';
	const availableText = available;

	// Get currency symbol or code
	const currency = product.Currency || '$';

	return {
		id: product.id,
		name: product.Title,
		description: product.Description,
		price: product.Price,
		currency: currency,
		image: fullImageUrl
			? {
					url: fullImageUrl,
					alternativeText: imageAlt,
				}
			: undefined,
		isAvailable: isAvailable,
		// Legacy format for compatibility with productCard
		localizeInfos: {
			title: product.Title,
		},
		attributeValues: {
			p_title: { value: product.Title },
			p_description: {
				value: product.Description
					? [{ htmlValue: product.Description }]
					: [],
			},
			p_price: { value: product.Price },
			p_image: {
				value: {
					downloadLink: fullImageUrl || '',
				},
			},
			p_available: availableText,
			// Add currency to attributeValues for potential use
			p_currency: { value: currency },
		},
	};
}

export const getProductDetails = async (productId: number): Promise<IProduct | null> => {
	if (!productId) {
		throw new Error("Product ID is required");
	}

	try {
		console.log(`Fetching product with ID: ${productId}`);
		
		// In Strapi v5, single product lookup by ID might not work directly
		// Use filter-based approach instead, which we know works from getAllProducts
		const response = await strapiClient.getProducts({
			populate: '*',
			filters: {
				id: {
					$eq: productId,
				},
			},
		});
		
		console.log('Strapi getProduct response:', JSON.stringify(response, null, 2));
		
		// Check if response has error (404, etc.)
		if (response?.error) {
			console.error('Strapi API error:', response.error);
			if (response.error.status === 404) {
				console.log(`Product with ID ${productId} not found`);
				return null;
			}
			return null;
		}

		if (!response?.data) {
			console.error('No product data found for ID:', productId);
			console.error('Full response:', response);
			return null;
		}

		// Handle Strapi response format - data comes as array when using filters
		let productsData: any[] = [];
		
		if (Array.isArray(response.data)) {
			productsData = response.data;
		} else {
			productsData = [response.data];
		}

		if (productsData.length === 0) {
			console.log(`Product with ID ${productId} not found`);
			return null;
		}

		// Get the first (and should be only) product
		const productData = productsData[0];
		
		// Check if productData is actually an error response
		if (productData && typeof productData === 'object' && 'error' in productData) {
			console.error('Product data contains error:', productData);
			return null;
		}

		console.log('Transforming product data:', productData);
		const transformed = transformProduct(productData);
		console.log('Transformed product:', transformed);
		
		return transformed;
	} catch (error: any) {
		// Handle 404 errors gracefully
		if (error?.error?.status === 404) {
			console.log(`Product with ID ${productId} not found (404)`);
			return null;
		}
		
		console.error('Failed to fetch product details:', error);
		// Return null instead of throwing to prevent page crash
		return null;
	}
};