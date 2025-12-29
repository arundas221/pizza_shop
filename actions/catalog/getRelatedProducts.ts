"use server";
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

export const getRelatedProducts = async (
  productId: number
): Promise<IProduct[]> => {
	if (!productId) {
		throw new Error('Product ID is required to fetch related products');
	}

	try {
		// Fetch all products and filter out the current product
		// In a real app, you might want to filter by category or other criteria
		const response = await strapiClient.getProducts({
			populate: '*',
			pagination: {
				page: 1,
				pageSize: 10, // Get more products to have options after filtering
			},
		});

		// Handle Strapi response format - data comes in flat structure
		let productsData: any[] = [];
		
		if (response?.data) {
			if (Array.isArray(response.data)) {
				productsData = response.data;
			} else {
				productsData = [response.data];
			}
		}

		// Filter out the current product and limit to 4 related products
		const relatedProducts = productsData
			.filter((p) => p.id !== productId)
			.slice(0, 4)
			.map(transformProduct);

		return relatedProducts;
	} catch (error) {
		console.error('Failed to fetch related products:', error);
		// Return empty array instead of throwing to prevent page crash
		return [];
	}
};
