"use server";

import { cookies } from "next/headers";

export default async function logoutAction() {
	const cookieStore = await cookies();
	const accessToken = cookieStore.get('access_token')?.value;
	const userId = cookieStore.get('user_id')?.value;

	// Check if user is logged in
	if (!accessToken && !userId) {
		return {
			message: 'You are not currently logged in.',
		};
	}

	try {
		// Strapi doesn't require a server-side logout endpoint
		// We just need to clear the cookies on the client side
		// Delete all auth-related cookies
		cookieStore.delete('access_token');
		cookieStore.delete('user_id');
		cookieStore.delete('refresh_token');

		cookieStore.set('access_token', '', {
			maxAge: 0,
			path: '/',
		});
		cookieStore.set('user_id', '', {
			maxAge: 0,
			path: '/',
		});
		cookieStore.set('refresh_token', '', {
			maxAge: 0,
			path: '/',
		});

		return {
			message: 'You have been logged out successfully.',
		};
	} catch (err: unknown) {
		console.error('Error logging out:', err);
		return {
			message: 'An error occurred while logging out.',
		};
	}
}
