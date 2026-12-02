import { TestBed } from '@angular/core/testing';
import { createInMemoryStorage } from '../../../testing/in-memory-storage';
import { LEGACY_APP_AUTH_TOKEN_STORAGE_KEY } from '../legacy-app/legacy-app-contract';
import { AuthTokenStore } from './auth-token-store';
import { BROWSER_LOCAL_STORAGE } from './browser-local-storage';

function createAuthTokenStore(storedEntries: Record<string, string>): AuthTokenStore {
	TestBed.configureTestingModule({
		providers: [
			{ provide: BROWSER_LOCAL_STORAGE, useValue: createInMemoryStorage(storedEntries) },
		],
	});
	return TestBed.inject(AuthTokenStore);
}

describe('AuthTokenStore', () => {
	it('reads the token the old app stored', () => {
		const authTokenStore = createAuthTokenStore({
			[LEGACY_APP_AUTH_TOKEN_STORAGE_KEY]: 'token-from-old-app',
		});

		expect(authTokenStore.readAuthToken()).toBe('token-from-old-app');
		expect(authTokenStore.hasAuthToken()).toBe(true);
	});

	it('treats a missing token as logged out', () => {
		const authTokenStore = createAuthTokenStore({});

		expect(authTokenStore.readAuthToken()).toBeNull();
		expect(authTokenStore.hasAuthToken()).toBe(false);
	});

	it('treats an empty token as logged out', () => {
		const authTokenStore = createAuthTokenStore({ [LEGACY_APP_AUTH_TOKEN_STORAGE_KEY]: '' });

		expect(authTokenStore.hasAuthToken()).toBe(false);
	});
});
