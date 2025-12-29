"use server";

import { strapiClient } from "@/lib/strapi";
import { cookies } from "next/headers";
import type { StrapiUser } from "@/lib/strapi";

export default async function getUserSession(): Promise<StrapiUser | null | undefined> {
	const cookieStore = await cookies();
	const accessToken = cookieStore.get('access_token')?.value;

	if (!accessToken) {
		return null;
	}

	try {
		const currentUser = await strapiClient.getMe(accessToken);

		if (!currentUser || !currentUser.id) {
			return null;
		}

		return currentUser;
	} catch (err: any) {
		if (err?.error?.status === 401 || err?.status === 401) {
			cookieStore.delete('access_token');
			cookieStore.delete('user_id');
			return null;
		}

		console.error('Error getting user session:', err);
		return null;
	}
}
