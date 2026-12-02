import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { createInMemoryStorage } from '../../../testing/in-memory-storage';
import { LEGACY_APP_AUTH_TOKEN_STORAGE_KEY } from '../legacy-app/legacy-app-contract';
import { LegacyAppNavigator } from '../legacy-app/legacy-app-navigator';
import { buildStelaApiUrl } from '../stela/stela-api-url';
import { BROWSER_LOCAL_STORAGE } from './browser-local-storage';
import { stelaAuthTokenInterceptor } from './stela-auth-token-interceptor';

const STORED_AUTH_TOKEN = 'token-from-old-app';

describe('stelaAuthTokenInterceptor', () => {
	let httpClient: HttpClient;
	let httpTestingController: HttpTestingController;
	let goToLogin: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		goToLogin = vi.fn();
		TestBed.configureTestingModule({
			providers: [
				provideHttpClient(withInterceptors([stelaAuthTokenInterceptor])),
				provideHttpClientTesting(),
				{
					provide: BROWSER_LOCAL_STORAGE,
					useValue: createInMemoryStorage({
						[LEGACY_APP_AUTH_TOKEN_STORAGE_KEY]: STORED_AUTH_TOKEN,
					}),
				},
				{ provide: LegacyAppNavigator, useValue: { goToLogin } },
			],
		});
		httpClient = TestBed.inject(HttpClient);
		httpTestingController = TestBed.inject(HttpTestingController);
	});

	afterEach(() => httpTestingController.verify());

	it('adds the bearer token to stela requests', () => {
		httpClient.get(buildStelaApiUrl('/events/checklist')).subscribe();

		const stelaRequest = httpTestingController.expectOne(buildStelaApiUrl('/events/checklist'));
		expect(stelaRequest.request.headers.get('Authorization')).toBe(
			`Bearer ${STORED_AUTH_TOKEN}`,
		);
		stelaRequest.flush({});
	});

	it('leaves requests to other servers untouched', () => {
		httpClient.get('/api/auth/loggedIn').subscribe();

		const nonStelaRequest = httpTestingController.expectOne('/api/auth/loggedIn');
		expect(nonStelaRequest.request.headers.has('Authorization')).toBe(false);
		nonStelaRequest.flush({});
	});

	it('sends the user to the old app login when stela rejects the token', () => {
		httpClient.get(buildStelaApiUrl('/archives')).subscribe({ error: () => undefined });

		httpTestingController
			.expectOne(buildStelaApiUrl('/archives'))
			.flush({ error: 'Invalid token' }, { status: 401, statusText: 'Unauthorized' });

		expect(goToLogin).toHaveBeenCalledOnce();
	});

	it('does not redirect on other errors', () => {
		httpClient.get(buildStelaApiUrl('/archives')).subscribe({ error: () => undefined });

		httpTestingController
			.expectOne(buildStelaApiUrl('/archives'))
			.flush({}, { status: 500, statusText: 'Server Error' });

		expect(goToLogin).not.toHaveBeenCalled();
	});
});
