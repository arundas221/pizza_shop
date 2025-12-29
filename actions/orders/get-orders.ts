"use server";

import { strapiClient } from "@/lib/strapi";
import getUserSession from "@/actions/auth/getUserSession";

export const getOrders = async () => {
	try {
		// Get user session to filter orders by userId (optional)
		let userId: number | undefined;
		try {
			const user = await getUserSession();
			if (user?.id) {
				userId = user.id;
			}
		} catch (error) {
			console.log("User not logged in, fetching all orders");
		}

		const filters: Record<string, any> = {};
		if (userId) {
			filters.userId = { $eq: userId };
		}

		// Fetch orders from Strapi
		const response = await strapiClient.getOrders({
			populate: '*', // Populate all relations including order_items
			filters,
			sort: 'createdAt:desc',
		});

		if (response?.error) {
			console.error('Error fetching orders:', response.error);
			return { items: [], total: 0 };
		}

		// Transform Strapi orders to match the expected format
		const orders = response.data || [];
		// Handle both single order and array of orders
		const transformedOrders: any[] = Array.isArray(orders) ? orders : [orders];

		// Map Strapi orders to the format expected by the UI
		const items = transformedOrders.map((order: any) => {
			// Handle Strapi v4 format (with attributes) or flat format
			const orderData = order.attributes || order;
			const orderId = order.id || orderData.id;
			const orderItems = orderData.order_items?.data || orderData.order_items || [];
			
			// Transform order items to products format
			const products = (Array.isArray(orderItems) ? orderItems : []).map((item: any) => {
				const itemData = item.attributes || item;
				return {
					id: item.id || itemData.productId || 0,
					title: itemData.productName || 'Unknown Product',
					price: itemData.price || 0,
					quantity: itemData.quantity || 1,
				};
			});

			return {
				id: orderId || 0,
				createdDate: orderData.createdAt || new Date().toISOString(),
				statusIdentifier: orderData.orderStatus || 'pending',
				totalSum: orderData.total?.toFixed(2) || '0.00',
				products,
			};
		});

		return {
			items,
			total: items.length,
		};
	} catch (error) {
		console.error('Error fetching orders:', error);
		return { items: [], total: 0 };
	}
};
