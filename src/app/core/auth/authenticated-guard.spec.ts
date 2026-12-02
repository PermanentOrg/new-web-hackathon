import { TestBed } from '@angular/core/testing';
import type { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { createInMemoryStorage } from '../../../testing/in-memory-storage';
import { LEGACY_APP_AUTH_TOKEN_STORAGE_KEY } from '../legacy-app/legacy-app-contract';
import { LegacyAppNavigator } from '../legacy-app/legacy-app-navigator';
import { authenticatedGuard } from './authenticated-guard';
import { BROWSER_LOCAL_STORAGE } from './browser-local-storage';

function runAuthenticatedGuard(storedEntries: Record<string, string>) {
	const goToLogin = vi.fn();
	TestBed.configureTestingModule({
		providers: [
			{ provide: BROWSER_LOCAL_STORAGE, useValue: createInMemoryStorage(storedEntries) },
			{ provide: LegacyAppNavigator, useValue: { goToLogin } },
		],
	});
	const guardResult = TestBed.runInInjectionContext(() =>
		authenticatedGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
	);
	return { guardResult, goToLogin };
}

describe('authenticatedGuard', () => {
	it('lets a logged-in user through', () => {
		const { guardResult, goToLogin } = runAuthenticatedGuard({
			[LEGACY_APP_AUTH_TOKEN_STORAGE_KEY]: 'token-from-old-app',
		});

		expect(guardResult).toBe(true);
		expect(goToLogin).not.toHaveBeenCalled();
	});

	it('sends a logged-out user to the old app login', () => {
		const { guardResult, goToLogin } = runAuthenticatedGuard({});

		expect(guardResult).toBe(false);
		expect(goToLogin).toHaveBeenCalledOnce();
	});
});
