import { TestBed } from '@angular/core/testing';
import { BackToLegacyAppLink } from './back-to-legacy-app-link';
import { LEGACY_APP_PRIVATE_FILES_URL } from './legacy-app-contract';

describe('BackToLegacyAppLink', () => {
	it('links back to the old app', async () => {
		const fixture = TestBed.createComponent(BackToLegacyAppLink);
		await fixture.whenStable();

		const backToLegacyAppAnchor = (fixture.nativeElement as HTMLElement).querySelector('a');

		expect(backToLegacyAppAnchor?.textContent.trim()).toBe('I want to go back');
		expect(backToLegacyAppAnchor?.getAttribute('href')).toBe(LEGACY_APP_PRIVATE_FILES_URL);
	});
});
