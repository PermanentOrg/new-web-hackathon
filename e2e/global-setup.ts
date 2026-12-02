import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import {
	E2E_BASE_URL,
	E2E_SESSION_FILE_PATH,
	LEGACY_APP_LOGIN_PATH,
	LEGACY_APP_PRIVATE_FILES_PATH,
	readRequiredEnvironmentVariable,
} from './support/e2e-environment';

const SIGN_IN_TIMEOUT_MILLISECONDS = 60_000;

export default async function signInThroughLegacyAppAndSaveSession(): Promise<void> {
	const accountEmail = readRequiredEnvironmentVariable('E2E_ACCOUNT_EMAIL');
	const accountPassword = readRequiredEnvironmentVariable('E2E_ACCOUNT_PASSWORD');

	const browser = await chromium.launch();
	try {
		const browserContext = await browser.newContext({
			baseURL: E2E_BASE_URL,
			ignoreHTTPSErrors: true,
		});
		const page = await browserContext.newPage();
		await page.goto(LEGACY_APP_LOGIN_PATH);
		await page.getByRole('textbox', { name: 'Email Address' }).fill(accountEmail);
		await page.locator('input[type="password"]').fill(accountPassword);
		await page.getByRole('button', { name: 'Sign in', exact: true }).click();
		await page.waitForURL(`**${LEGACY_APP_PRIVATE_FILES_PATH}**`, {
			timeout: SIGN_IN_TIMEOUT_MILLISECONDS,
		});

		mkdirSync(path.dirname(E2E_SESSION_FILE_PATH), { recursive: true });
		await browserContext.storageState({ path: E2E_SESSION_FILE_PATH });
	} finally {
		await browser.close();
	}
}
