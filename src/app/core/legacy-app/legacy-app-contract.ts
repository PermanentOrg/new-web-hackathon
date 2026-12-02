// Everything this app knows about the old web-app lives here, so it is easy to find and delete.
export const LEGACY_APP_AUTH_TOKEN_STORAGE_KEY = 'AUTH_TOKEN';
export const LEGACY_APP_LOGIN_URL = '/app/auth/login';
export const LEGACY_APP_PRIVATE_FILES_URL = '/app/private';
export const LEGACY_APP_PUBLIC_GALLERY_URL = '/gallery';
// The archive settings dialog opens on the tab named by the URL fragment.
export const LEGACY_APP_LEGACY_PLANNING_URL = '/app/(private//dialog:settings)#legacy-planning';
export const LEGACY_APP_APP_FILES_URL = '/app/apps';
export const LEGACY_APP_ACCOUNT_SETTINGS_URL = '/app/(private//dialog:account)';
export const LEGACY_APP_HELP_URL = 'https://desk.zoho.com/portal/permanent/home';

// Any `/app/...` route switches to the archive named by `targetArchiveNbr` before it opens.
export function buildLegacyAppSwitchToArchiveUrl(archiveNbr: string): string {
	const switchToArchiveSearchParams = new URLSearchParams({ targetArchiveNbr: archiveNbr });
	return `${LEGACY_APP_PRIVATE_FILES_URL}?${switchToArchiveSearchParams.toString()}`;
}
