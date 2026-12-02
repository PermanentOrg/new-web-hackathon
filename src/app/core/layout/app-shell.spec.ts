import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { buildStelaApiUrl } from '../stela/stela-api-url';
import {
	LEGACY_APP_APP_FILES_URL,
	LEGACY_APP_HELP_URL,
	LEGACY_APP_LEGACY_PLANNING_URL,
	LEGACY_APP_PUBLIC_GALLERY_URL,
} from '../legacy-app/legacy-app-contract';
import { AppShell } from './app-shell';

async function renderNavigationLinks(): Promise<HTMLAnchorElement[]> {
	TestBed.configureTestingModule({
		providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
	});
	const fixture = TestBed.createComponent(AppShell);
	TestBed.tick();
	TestBed.inject(HttpTestingController)
		.expectOne(buildStelaApiUrl('/account/me'))
		.flush({
			data: { fullName: 'Robert Friedman', primaryEmail: { address: 'r@example.com' } },
		});
	await fixture.whenStable();
	return [
		...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>(
			'mat-nav-list a',
		),
	];
}

describe('AppShell', () => {
	afterEach(() => TestBed.inject(HttpTestingController).verify());

	it('lists the menu items from the design, in order', async () => {
		const navigationLinks = await renderNavigationLinks();

		expect(navigationLinks.map((navigationLink) => navigationLink.textContent.trim())).toEqual([
			'homeHome',
			'account_balancePublic Gallery',
			'volunteer_activismLegacy Planning',
			'dashboard_customizeApp Files',
			'supportHelp',
		]);
	});

	it('keeps Home in the new app and sends the rest to the old app or the help desk', async () => {
		const navigationLinks = await renderNavigationLinks();

		expect(
			navigationLinks.map((navigationLink) => navigationLink.getAttribute('href')),
		).toEqual([
			'/dashboard',
			LEGACY_APP_PUBLIC_GALLERY_URL,
			LEGACY_APP_LEGACY_PLANNING_URL,
			LEGACY_APP_APP_FILES_URL,
			LEGACY_APP_HELP_URL,
		]);
	});

	it('opens only Help in a new tab', async () => {
		const navigationLinks = await renderNavigationLinks();

		expect(
			navigationLinks.map((navigationLink) => navigationLink.getAttribute('target')),
		).toEqual([null, null, null, null, '_blank']);
	});
});
