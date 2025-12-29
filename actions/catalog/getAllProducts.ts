'use server';

import { strapiClient } from '@/lib/strapi';
import type { StrapiProduct } from '@/lib/strapi';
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

export const getAllProducts = async (): Promise<IProduct[]> => {
	try {
		console.log('Fetching products from Strapi...');
		const response = await strapiClient.getProducts({
			populate: '*',
		});

		console.log('Strapi API Response:', JSON.stringify(response, null, 2));

		// Handle Strapi response format - data comes in flat structure, not nested under attributes
		let productsData: any[] = [];
		
		if (response?.data) {
			if (Array.isArray(response.data)) {
				productsData = response.data;
			} else {
				// If it's a single product, wrap it in an array
				productsData = [response.data];
			}
		}

		if (productsData.length > 0) {
			console.log(`Found ${productsData.length} products`);
			const transformed = productsData.map(transformProduct);
			console.log('Transformed products:', transformed.length);
			return transformed;
		}

		console.warn('No data in response or data is not an array:', response);
		return [];
	} catch (error: any) {
		console.error('Error fetching all products:', error);
		console.error('Error details:', {
			message: error?.message,
			status: error?.error?.status,
			statusCode: error?.statusCode,
			fullError: error
		});
		return [];
	}
};

