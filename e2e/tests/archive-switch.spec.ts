import { expect, test } from '@playwright/test';
import { LEGACY_APP_PRIVATE_FILES_PATH, NEW_APP_DASHBOARD_PATH } from '../support/e2e-environment';
import { openDashboardAndCaptureStelaData } from '../support/stela-responses';

const MINIMUM_OWNED_ARCHIVES_FOR_SWITCH_TEST = 2;

test.describe('opening an archive in the old app', () => {
	test('clicking an archive that is not the current one makes the old app switch to it', async ({
		page,
	}) => {
		const { ownedArchives } = await openDashboardAndCaptureStelaData(
			page,
			NEW_APP_DASHBOARD_PATH,
		);
		test.skip(
			ownedArchives.length < MINIMUM_OWNED_ARCHIVES_FOR_SWITCH_TEST,
			'The test account needs to own at least two archives.',
		);
		const secondOwnedArchive = ownedArchives[1];

		// The old app only switches when the target isn't already current, so make the first one current.
		await page.locator('a.archive-list__item').nth(0).click();
		await page.waitForURL(`**${LEGACY_APP_PRIVATE_FILES_PATH}**`);
		await page.waitForLoadState('networkidle');

		await page.goto(NEW_APP_DASHBOARD_PATH);
		const archiveChangeRequest = page.waitForRequest(
			(request) => request.method() === 'POST' && request.url().includes('/archive/change'),
		);
		await page.locator('a.archive-list__item').nth(1).click();

		const switchRequest = await archiveChangeRequest;
		expect(switchRequest.postData()).toContain(secondOwnedArchive.archiveNbr);
		const switchResponse = await switchRequest.response();
		expect(switchResponse?.ok()).toBe(true);
		await expect(page).toHaveURL(new RegExp(LEGACY_APP_PRIVATE_FILES_PATH));
	});
});
