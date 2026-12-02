import { InjectionToken } from '@angular/core';

export const BROWSER_LOCAL_STORAGE = new InjectionToken<Storage>('BROWSER_LOCAL_STORAGE', {
	providedIn: 'root',
	factory: () => localStorage,
});
