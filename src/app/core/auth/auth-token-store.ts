import { Service, inject } from '@angular/core';
import { LEGACY_APP_AUTH_TOKEN_STORAGE_KEY } from '../legacy-app/legacy-app-contract';
import { BROWSER_LOCAL_STORAGE } from './browser-local-storage';

@Service()
export class AuthTokenStore {
	private readonly browserLocalStorage = inject(BROWSER_LOCAL_STORAGE);

	public readAuthToken(): string | null {
		const storedAuthToken = this.browserLocalStorage.getItem(LEGACY_APP_AUTH_TOKEN_STORAGE_KEY);
		return storedAuthToken === null || storedAuthToken === '' ? null : storedAuthToken;
	}

	public hasAuthToken(): boolean {
		return this.readAuthToken() !== null;
	}
}
