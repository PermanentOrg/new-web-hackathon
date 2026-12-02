import { expect, test } from '@playwright/test';
import { NEW_APP_DASHBOARD_PATH } from '../support/e2e-environment';

test.describe('phone layout', () => {
	test('the menu folds into a drawer that closes after picking Home', async ({ page }) => {
		await page.goto(NEW_APP_DASHBOARD_PATH);
		const mainNavigation = page.getByLabel('Main navigation');
		await expect(mainNavigation).toBeHidden();

		await page.getByRole('button', { name: 'Open navigation menu' }).click();
		await expect(mainNavigation).toBeVisible();
		await mainNavigation.getByRole('link', { name: 'Home' }).click();

		await expect(mainNavigation).toBeHidden();
		await expect(page.getByRole('heading', { level: 1, name: 'My Dashboard' })).toBeVisible();
	});

	test('the title and I want to go back share one line', async ({ page }) => {
		await page.goto(NEW_APP_DASHBOARD_PATH);

		const pageTitleBox = await page
			.getByRole('heading', { level: 1, name: 'My Dashboard' })
			.boundingBox();
		const wayBackButtonBox = await page
			.getByRole('link', { name: 'I want to go back' })
			.boundingBox();
		const pageTitleCenterY = (pageTitleBox?.y ?? 0) + (pageTitleBox?.height ?? 0) / 2;
		const wayBackButtonCenterY =
			(wayBackButtonBox?.y ?? 0) + (wayBackButtonBox?.height ?? 0) / 2;
		expect(Math.abs(pageTitleCenterY - wayBackButtonCenterY)).toBeLessThan(
			wayBackButtonBox?.height ?? 0,
		);
	});
});
