"use server";

import { strapiClient } from "@/lib/strapi";
import type { StrapiCatalog } from "@/lib/strapi";

export const getCatalogs = async (): Promise<StrapiCatalog[]> => {
	try {
		const response = await strapiClient.getCatalogs({
			populate: 'products',
		});

		if (response?.data) {
			// Handle both single array and nested array cases
			const data = response.data;
			if (Array.isArray(data)) {
				// Check if it's a nested array (StrapiCatalog[][])
				if (data.length > 0 && Array.isArray(data[0])) {
					return (data as StrapiCatalog[][]).flat();
				}
				// It's a regular array (StrapiCatalog[])
				return data as StrapiCatalog[];
			}
			// Single item, wrap in array
			return [data as StrapiCatalog];
		}

		return [];
	} catch (error) {
		console.error('Error fetching catalogs:', error);
		return [];
	}
};
