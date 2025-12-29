'use server';

import { strapiClient } from '@/lib/strapi';
import type { StrapiCatalog, StrapiProduct } from '@/lib/strapi';
import type { IProduct } from '@/types/product';
import { getCatalogs } from './getCatalog';

export const getCatalogWithProducts = async () => {
	try {
		const catalogs = await getCatalogs();

		const catalogWithProducts = await Promise.all(
			catalogs.map(async (catalog) => {
				// If products are already populated, use them
				if (catalog.attributes.products?.data) {
				return {
					id: catalog.id,
					name: catalog.attributes.name,
					description: catalog.attributes.description,
					products: catalog.attributes.products.data.map(transformProduct),
					// Legacy format for compatibility
					localizeInfos: {
						title: catalog.attributes.name,
					},
					catalogProducts: {
						items: catalog.attributes.products.data.map(transformProduct),
					},
				};
				}

				// Otherwise, fetch products for this catalog
				// Note: This assumes you have a catalog-product relation
				// You might need to adjust based on your Strapi schema
				const productsResponse = await strapiClient.getProducts({
					populate: '*',
					filters: {
						// Adjust filter based on your schema
						// For example: category: { id: catalog.id }
					},
				});

				return {
					id: catalog.id,
					name: catalog.attributes.name,
					description: catalog.attributes.description,
					products: (productsResponse.data || []).map(transformProduct),
					// Legacy format for compatibility
					localizeInfos: {
						title: catalog.attributes.name,
					},
					catalogProducts: {
						items: (productsResponse.data || []).map(transformProduct),
					},
				};
			})
		);

		return catalogWithProducts;
	} catch (error) {
		console.error('Error fetching catalogs with products:', error);
		return [];
	}
};

// Transform Strapi product to IProduct format
// Note: Strapi returns flat structure, not nested under attributes
function transformProduct(product: any): IProduct {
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
	// Check both flat structure and nested attributes structure for compatibility
	const available = product.Available || product.attributes?.Available || 'Out of Order';
	const isAvailable = available === 'Available';
	const availableText = available;

	// Get currency symbol or code
	const currency = product.Currency || product.attributes?.Currency || '$';

	// Get title, price, description - handle both flat and nested structures
	const title = product.Title || product.attributes?.Title || '';
	const price = product.Price ?? product.attributes?.Price ?? 0;
	const description = product.Description || product.attributes?.Description;

	return {
		id: product.id,
		name: title,
		description: description,
		price: price,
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
			title: title,
		},
		attributeValues: {
			p_title: { value: title },
			p_description: {
				value: description
					? [{ htmlValue: description }]
					: [],
			},
			p_price: { value: price },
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
