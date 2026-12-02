import { expect, test } from '@playwright/test';
import { LEGACY_APP_LOGIN_PATH, NEW_APP_DASHBOARD_PATH } from '../support/e2e-environment';

test.describe('login hand-off', () => {
	test('a logged-in user stays in the new app without logging in again', async ({ page }) => {
		await page.goto(NEW_APP_DASHBOARD_PATH);
		await page.waitForLoadState('networkidle');

		await expect(page).toHaveURL(/\/next\/$/);
	});

	test.describe('without a session', () => {
		test.use({ storageState: { cookies: [], origins: [] } });

		test('a logged-out user is sent to the old app login page', async ({ page }) => {
			await page.goto(NEW_APP_DASHBOARD_PATH);

			await expect(page).toHaveURL(new RegExp(`${LEGACY_APP_LOGIN_PATH}`));
		});
	});
});
