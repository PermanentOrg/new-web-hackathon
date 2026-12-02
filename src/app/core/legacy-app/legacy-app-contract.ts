// Everything this app knows about the old web-app lives here, so it is easy to find and delete.
export const LEGACY_APP_AUTH_TOKEN_STORAGE_KEY = 'AUTH_TOKEN';
export const LEGACY_APP_LOGIN_URL = '/app/auth/login';
export const LEGACY_APP_PRIVATE_FILES_URL = '/app/private';

// Any `/app/...` route switches to the archive named by `targetArchiveNbr` before it opens.
export function buildLegacyAppSwitchToArchiveUrl(archiveNbr: string): string {
	const switchToArchiveSearchParams = new URLSearchParams({
		targetArchiveNbr: archiveNbr,
	});
	return `${LEGACY_APP_PRIVATE_FILES_URL}?${switchToArchiveSearchParams.toString()}`;
}
