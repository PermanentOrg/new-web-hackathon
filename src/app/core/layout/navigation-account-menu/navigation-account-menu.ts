import { Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import type { WidgetLoadState } from '../../../shared/data-access/widget-load-state';
import type { CurrentAccount } from '../../account/current-account';
import { LEGACY_APP_ACCOUNT_SETTINGS_URL } from '../../legacy-app/legacy-app-contract';

export const ACCOUNT_NAME_FALLBACK = 'Your account';

@Component({
	selector: 'pw-navigation-account-menu',
	imports: [MatIcon, MatMenu, MatMenuItem, MatMenuTrigger],
	templateUrl: './navigation-account-menu.html',
	styleUrl: './navigation-account-menu.scss',
})
export class NavigationAccountMenu {
	public readonly currentAccountLoadState = input.required<WidgetLoadState<CurrentAccount>>();

	protected readonly accountSettingsUrl = LEGACY_APP_ACCOUNT_SETTINGS_URL;

	private readonly loadedAccount = computed(() => {
		const currentAccountLoadState = this.currentAccountLoadState();
		return currentAccountLoadState.status === 'ready'
			? currentAccountLoadState.value
			: undefined;
	});

	protected readonly emailAddress = computed(() => this.loadedAccount()?.primaryEmail.address);

	protected readonly displayName = computed(() => {
		const trimmedFullName = this.loadedAccount()?.fullName?.trim();
		if (trimmedFullName !== undefined && trimmedFullName !== '') {
			return trimmedFullName;
		}
		return this.emailAddress() ?? ACCOUNT_NAME_FALLBACK;
	});
}
