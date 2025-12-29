'use server';

import { strapiClient } from '@/lib/strapi';
import getUserSession from '@/actions/auth/getUserSession';

export interface CreateFeedbackData {
	customerName: string;
	customerEmail?: string;
	rating: number;
	feedbackText: string;
	category?: string;
}

export async function createFeedback(
	feedbackData: CreateFeedbackData
): Promise<{ success: boolean; message: string; id?: number }> {
	try{
		let customerEmail = feedbackData.customerEmail;

		try {
			const user = await getUserSession();
			if (user && !customerEmail) {
				customerEmail = user.email;
			}
		} catch (error) {
			console.error('User not logged in, using provided email');
		}

		const response = await strapiClient.createFeedback({
			customerName: feedbackData.customerName,
			customerEmail,
			rating: feedbackData.rating,
			feedbackText: feedbackData.feedbackText,
			category: feedbackData.category,
			isApproved: false,
		});

		if (response?.error) {
			console.log('Error creating feedback:', response.error);
			return {
				success: false,
				message: response.error.message || 'Failed to submit feedback',
			};
		}

		const feedback = Array.isArray(response.data) ? response.data[0] : response.data;
		return {
			success: true,
			message: 'Feedback submitted successfully',
			id: feedback?.id,
		};
	} catch (error: any) {
		console.error('Error creating feedback:', error);
		return {
			success: false,
			message: error?.message || 'An error occurred while submitting feedback',
		};
	}
}