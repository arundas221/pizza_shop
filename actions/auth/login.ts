"use server";
import { strapiClient } from "@/lib/strapi";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Form field definitions for login
export interface FormField {
	marker: string;
	localizeInfos: {
		title: string;
	};
}

export const getLoginFormData = async (): Promise<FormField[]> => {
	// Return static form fields for login
	// In Strapi, we don't need to fetch form structure - we define it statically
	return [
		{
			marker: "email",
			localizeInfos: {
				title: "Email",
			},
		},
		{
			marker: "password",
			localizeInfos: {
				title: "Password",
			},
		},
	];
};

export const handleLoginSubmit = async (inputValues: {
	email: string;
	password: string;
}) => {
	try {
		// Strapi accepts email or username as identifier
		const response = await strapiClient.login(
			inputValues.email,
			inputValues.password
		);

		if (!response?.jwt || !response?.user) {
			return {
				message: "Invalid credentials",
			};
		}

		// Store JWT token in cookies
		(await cookies()).set('access_token', response.jwt, {
			maxAge: 60 * 60 * 24, // 24 hours
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
		});

		// Store user ID for reference
		(await cookies()).set('user_id', response.user.id.toString(), {
			maxAge: 60 * 60 * 24 * 7, // 7 days
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
		});

		redirect('/');
	} catch (error: any) {
		if (error?.digest?.startsWith('NEXT_REDIRECT') || error?.message === 'NEXT_REDIRECT') {
			throw error;
		}
	
		console.error('Error logging in:', error);
		
		if (error?.error?.status === 401 || error?.error?.status === 400) {
			const message = error?.error?.message || 'Invalid email or password';
			return { message };
		}

		return { message: 'Login failed. Please try again.' };
	}
};
