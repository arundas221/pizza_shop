"use server";

import { strapiClient } from "@/lib/strapi";
import type { IProduct } from "@/types/product";

function transformProduct(product: any): IProduct {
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

interface SearchParams {
  query: string;
}

export const searchProductsAction = async ({ query }: SearchParams): Promise<IProduct[]> => {
  try {
    if (!query || !query.trim()) {
      console.log("Search query is empty");
      return [];
    }

    console.log("Searching for:", query.trim());

    // Use Strapi filters to search by Title (case-insensitive contains)
    const response = await strapiClient.getProducts({
      populate: '*',
      filters: {
        Title: {
          $containsi: query.trim(),
        },
      },
    });

    console.log("Strapi search response:", response);

    // Handle Strapi response format - data comes in flat structure
    let productsData: any[] = [];
    
    if (response?.data) {
      if (Array.isArray(response.data)) {
        productsData = response.data;
      } else {
        // If it's a single product, wrap it in an array
        productsData = [response.data];
      }
    }

    console.log(`Found ${productsData.length} products`);

    if (productsData.length > 0) {
      const transformed = productsData.map(transformProduct);
      console.log(`Transformed ${transformed.length} products`);
      return transformed;
    }

    console.log("No products found");
    return [];
  } catch (error) {
    console.error("Error searching products:", error);
    return [];
  }
};
