"use server";
import { strapiClient } from "@/lib/strapi";

// Form field definitions for signup (replacing OneEntry dynamic form)
export interface FormField {
	marker: string;
	localizeInfos: {
		title: string;
	};
}

export const getSignupFormData = async (): Promise<FormField[]> => {
	// Return static form fields for signup
	// In Strapi, we don't need to fetch form structure - we define it statically
	return [
		{
			marker: "name",
			localizeInfos: {
				title: "Name",
			},
		},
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

export const handleSignupSubmit = async (inputValues: {
	email: string;
	password: string;
	name: string;
}) => {
	try {
		// Use name as username for Strapi
		const response = await strapiClient.register(
			inputValues.email,
			inputValues.password,
			inputValues.name
		);

		// Return success response
		return {
			identifier: response.user.id.toString(),
			jwt: response.jwt,
			user: response.user,
		};
	} catch (error: any) {
		console.error('Error signing up:', error);
		
		// Handle Strapi error format
		if (error?.error?.status === 400) {
			const message = error?.error?.message || 'Invalid registration data';
			return { message };
		}

		throw new Error('Signup failed. Please try again.');
	}
};
