import { ApiError, ApiResponse } from "@/types/api";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const apiConfig = {
	baseURL: API_BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
};

export async function handleResponse<T>(
	response: Response
): Promise<ApiResponse<T>> {
	if (!response.ok) {
		const error: ApiError = await response.json();
		throw error;
	}
	return response.json();
}

export function getAuthHeader(token: string) {
	return {
		Authorization: `Bearer ${token}`,
	};
}

export function buildUrl(
	path: string,
	params?: Record<string, string | number | boolean>
) {
	const url = new URL(`${apiConfig.baseURL}${path}`);
	if (params) {
		Object.entries(params).forEach(([key, value]) => {
			url.searchParams.append(key, String(value));
		});
	}
	return url.toString();
}
