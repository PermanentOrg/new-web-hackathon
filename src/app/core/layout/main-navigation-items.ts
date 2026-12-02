import {
	LEGACY_APP_APP_FILES_URL,
	LEGACY_APP_HELP_URL,
	LEGACY_APP_LEGACY_PLANNING_URL,
	LEGACY_APP_PUBLIC_GALLERY_URL,
} from '../legacy-app/legacy-app-contract';

export type MainNavigationDestination =
	| { kind: 'in-app-route'; routerLink: string }
	| { kind: 'legacy-app-page'; href: string }
	| { kind: 'external-page'; href: string };

export interface MainNavigationItem {
	label: string;
	icon: string;
	destination: MainNavigationDestination;
}

export const MAIN_NAVIGATION_ITEMS: readonly MainNavigationItem[] = [
	{
		label: 'Home',
		icon: 'home',
		destination: { kind: 'in-app-route', routerLink: '/dashboard' },
	},
	{
		label: 'Public Gallery',
		icon: 'account_balance',
		destination: { kind: 'legacy-app-page', href: LEGACY_APP_PUBLIC_GALLERY_URL },
	},
	{
		label: 'Legacy Planning',
		icon: 'volunteer_activism',
		destination: { kind: 'legacy-app-page', href: LEGACY_APP_LEGACY_PLANNING_URL },
	},
	{
		label: 'App Files',
		icon: 'dashboard_customize',
		destination: { kind: 'legacy-app-page', href: LEGACY_APP_APP_FILES_URL },
	},
	{
		label: 'Help',
		icon: 'support',
		destination: { kind: 'external-page', href: LEGACY_APP_HELP_URL },
	},
];
