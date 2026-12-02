export const STELA_API_BASE_PATH = '/api/v2';

export function buildStelaApiUrl(endpointPath: `/${string}`): string {
	return `${STELA_API_BASE_PATH}${endpointPath}`;
}

export function isStelaApiUrl(requestUrl: string): boolean {
	return requestUrl.startsWith(`${STELA_API_BASE_PATH}/`);
}
