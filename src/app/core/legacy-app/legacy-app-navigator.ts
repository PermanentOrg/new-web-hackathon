import { DOCUMENT, Service, inject } from '@angular/core';
import { LEGACY_APP_LOGIN_URL } from './legacy-app-contract';

@Service()
export class LegacyAppNavigator {
	private readonly document = inject(DOCUMENT);

	public goToLogin(): void {
		this.document.location.assign(LEGACY_APP_LOGIN_URL);
	}
}
