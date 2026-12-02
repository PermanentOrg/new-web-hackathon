import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { stelaAuthTokenInterceptor } from './core/auth/stela-auth-token-interceptor';
import { provideMaterialSymbolsIcons } from './core/icons/provide-material-symbols-icons';

export const appConfig: ApplicationConfig = {
	providers: [
		provideBrowserGlobalErrorListeners(),
		provideRouter(routes),
		provideHttpClient(withFetch(), withInterceptors([stelaAuthTokenInterceptor])),
		provideMaterialSymbolsIcons(),
	],
};
