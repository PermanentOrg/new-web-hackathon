import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { buildStelaApiUrl } from '../stela/stela-api-url';
import type { CurrentAccountResponseBody } from './current-account';
import { CurrentAccountFacade } from './current-account-facade';

const CURRENT_ACCOUNT_URL = buildStelaApiUrl('/account/me');

const currentAccountResponseBody: CurrentAccountResponseBody = {
	data: { fullName: 'Robert Friedman', primaryEmail: { address: 'robert@example.com' } },
};

describe('CurrentAccountFacade', () => {
	let currentAccountFacade: CurrentAccountFacade;
	let httpTestingController: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting()],
		});
		currentAccountFacade = TestBed.inject(CurrentAccountFacade);
		httpTestingController = TestBed.inject(HttpTestingController);
		TestBed.tick();
	});

	afterEach(() => httpTestingController.verify());

	it('exposes the account once stela answers', async () => {
		expect(currentAccountFacade.currentAccountLoadState()).toEqual({ status: 'loading' });

		httpTestingController.expectOne(CURRENT_ACCOUNT_URL).flush(currentAccountResponseBody);
		await TestBed.inject(ApplicationRef).whenStable();

		expect(currentAccountFacade.currentAccountLoadState()).toEqual({
			status: 'ready',
			value: currentAccountResponseBody.data,
		});
	});

	it('reports an error when stela fails', async () => {
		httpTestingController
			.expectOne(CURRENT_ACCOUNT_URL)
			.flush({}, { status: 500, statusText: 'Server Error' });
		await TestBed.inject(ApplicationRef).whenStable();

		expect(currentAccountFacade.currentAccountLoadState()).toEqual({ status: 'error' });
	});
});
