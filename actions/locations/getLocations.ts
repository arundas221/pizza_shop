'use server';

import { strapiClient } from '@/lib/strapi';

export interface Location {
	id: number;
	name: string;
	address: string;
	phone?: string;
	email?: string;
	image?: {
		url: string;
		alternativeText?: string;
	};
}

export async function getLocations(): Promise<Location[]> {
	try {
		const response = await strapiClient.getLocations({
			populate: '*',
			sort: 'createdAt:asc',
		});

		if (response?.error) {
			console.error('Error fetching locations:', response.error);
			return [];
		}

		const locations = response.data || [];
		const locationsArray = Array.isArray(locations) ? locations : [locations];

		return locationsArray.map((location: any) => {
			const locationData = location.attributes || location;
			
			// Handle Image - can be null, object, or nested structure
			let imageUrl: string | undefined = undefined;
			let imageAlt: string | undefined = undefined;
			
			if (locationData.Image) {
				if (locationData.Image?.data?.attributes?.url) {
					imageUrl = locationData.Image.data.attributes.url;
					imageAlt = locationData.Image.data.attributes.alternativeText;
				} else if (locationData.Image?.url) {
					imageUrl = locationData.Image.url;
					imageAlt = locationData.Image.alternativeText;
				}
			}
			
			const fullImageUrl = imageUrl 
				? (imageUrl.startsWith('http') ? imageUrl : `${process.env.STRAPI_URL || 'http://localhost:1337'}${imageUrl}`)
				: undefined;

			return {
				id: location.id || locationData.id,
				name: locationData.Name || locationData.name || '',
				address: locationData.Address || locationData.address || '',
				phone: locationData.Phone || locationData.phone || undefined,
				email: locationData.Email || locationData.email || undefined,
				image: fullImageUrl
					? {
							url: fullImageUrl,
							alternativeText: imageAlt,
						}
					: undefined,
			};
		});
	} catch (error) {
		console.error('Error fetching locations:', error);
		return [];
	}
}

