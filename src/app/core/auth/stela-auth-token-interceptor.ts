import { HttpErrorResponse, HttpStatusCode, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { LegacyAppNavigator } from '../legacy-app/legacy-app-navigator';
import { isStelaApiUrl } from '../stela/stela-api-url';
import { AuthTokenStore } from './auth-token-store';

export const stelaAuthTokenInterceptor: HttpInterceptorFn = (request, next) => {
	if (!isStelaApiUrl(request.url)) {
		return next(request);
	}
	const authToken = inject(AuthTokenStore).readAuthToken();
	const legacyAppNavigator = inject(LegacyAppNavigator);
	const authenticatedRequest =
		authToken === null
			? request
			: request.clone({ setHeaders: { Authorization: `Bearer ${authToken}` } });

	return next(authenticatedRequest).pipe(
		catchError((requestError: unknown) => {
			if (
				requestError instanceof HttpErrorResponse &&
				requestError.status === HttpStatusCode.Unauthorized
			) {
				legacyAppNavigator.goToLogin();
			}
			return throwError(() => requestError);
		}),
	);
};
