import { TestBed } from '@angular/core/testing';
import type { WidgetLoadState } from '../../../shared/data-access/widget-load-state';
import type { CurrentAccount } from '../../account/current-account';
import { LEGACY_APP_ACCOUNT_SETTINGS_URL } from '../../legacy-app/legacy-app-contract';
import { ACCOUNT_NAME_FALLBACK, NavigationAccountMenu } from './navigation-account-menu';

const robertAccount: CurrentAccount = {
	fullName: 'Robert Friedman',
	primaryEmail: { address: 'robert@example.com' },
};

async function renderAccountMenu(currentAccountLoadState: WidgetLoadState<CurrentAccount>) {
	const fixture = TestBed.createComponent(NavigationAccountMenu);
	fixture.componentRef.setInput('currentAccountLoadState', currentAccountLoadState);
	await fixture.whenStable();
	return fixture;
}

describe('NavigationAccountMenu', () => {
	it('shows the account name and email', async () => {
		const fixture = await renderAccountMenu({ status: 'ready', value: robertAccount });
		const hostElement = fixture.nativeElement as HTMLElement;

		expect(hostElement.querySelector('.navigation-account-menu__name')?.textContent).toBe(
			'Robert Friedman',
		);
		expect(hostElement.querySelector('.navigation-account-menu__email')?.textContent).toBe(
			'robert@example.com',
		);
	});

	it('falls back to the email when the account has no name', async () => {
		const fixture = await renderAccountMenu({
			status: 'ready',
			value: { ...robertAccount, fullName: '  ' },
		});

		expect(
			(fixture.nativeElement as HTMLElement).querySelector('.navigation-account-menu__name')
				?.textContent,
		).toBe('robert@example.com');
	});

	it('shows a generic label until the account is known', async () => {
		const fixture = await renderAccountMenu({ status: 'loading' });
		const hostElement = fixture.nativeElement as HTMLElement;

		expect(hostElement.querySelector('.navigation-account-menu__name')?.textContent).toBe(
			ACCOUNT_NAME_FALLBACK,
		);
		expect(hostElement.querySelector('.navigation-account-menu__email')).toBeNull();
	});

	it('opens a menu that links to the old account settings', async () => {
		const fixture = await renderAccountMenu({ status: 'ready', value: robertAccount });

		(fixture.nativeElement as HTMLElement)
			.querySelector<HTMLButtonElement>('.navigation-account-menu__trigger')
			?.click();
		await fixture.whenStable();

		const accountSettingsLink = document.querySelector<HTMLAnchorElement>('a[mat-menu-item]');
		expect(accountSettingsLink?.textContent.trim()).toContain('Account settings');
		expect(accountSettingsLink?.getAttribute('href')).toBe(LEGACY_APP_ACCOUNT_SETTINGS_URL);
		expect(accountSettingsLink?.closest('.mat-mdc-menu-panel')?.classList).toContain(
			'pw-navigation-account-menu-panel',
		);
	});
});
