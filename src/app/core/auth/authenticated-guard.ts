import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { LegacyAppNavigator } from '../legacy-app/legacy-app-navigator';
import { AuthTokenStore } from './auth-token-store';

export const authenticatedGuard: CanActivateFn = () => {
	if (inject(AuthTokenStore).hasAuthToken()) {
		return true;
	}
	inject(LegacyAppNavigator).goToLogin();
	return false;
};
