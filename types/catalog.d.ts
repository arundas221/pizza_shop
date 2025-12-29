import { IProduct } from "./product";

// Strapi Catalog Type (replacing OneEntry)
export interface ICatalog {
	id: number;
	name: string;
	description?: string;
	products?: IProduct[];
	// Legacy compatibility fields
	localizeInfos?: {
		title?: string;
	};
	catalogProducts?: {
		items: IProduct[];
	};
}
