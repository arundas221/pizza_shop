// Strapi Product Type (replacing OneEntry)
export interface IProduct {
	id: number;
	name: string;
	description?: string;
	price: number;
	currency?: string; // Currency field from Strapi
	image?: {
		url: string;
		alternativeText?: string;
	};
	category?: {
		id: number;
		name: string;
	};
	isAvailable?: boolean;
	// Legacy compatibility fields (for gradual migration)
	localizeInfos?: {
		title: string;
	};
	attributeValues?: {
		p_description?: { value: { htmlValue: string }[] };
		p_price?: { value: number };
		p_image?: { value: { downloadLink: string } };
		p_title?: { value: string };
		p_available?: string; // Enumeration value (e.g., "Available", "Unavailable")
		p_currency?: { value: string }; // Currency value
	};
}
