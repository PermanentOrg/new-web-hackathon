import { existsSync } from 'node:fs';
import path from 'node:path';

const ENVIRONMENT_FILE_PATH = path.join(__dirname, '..', '..', '.env');
if (existsSync(ENVIRONMENT_FILE_PATH)) {
	process.loadEnvFile(ENVIRONMENT_FILE_PATH);
}

const DEFAULT_E2E_BASE_URL = 'https://local.permanent.org';

export const E2E_BASE_URL = process.env['E2E_BASE_URL'] ?? DEFAULT_E2E_BASE_URL;
export const E2E_SESSION_FILE_PATH = path.join(__dirname, '..', '.auth', 'session.json');

export const NEW_APP_DASHBOARD_PATH = '/next/';
export const LEGACY_APP_LOGIN_PATH = '/app/auth/login';
export const LEGACY_APP_PRIVATE_FILES_PATH = '/app/private';

export function readRequiredEnvironmentVariable(variableName: string): string {
	const variableValue = process.env[variableName]?.trim();
	if (variableValue === undefined || variableValue === '') {
		throw new Error(
			`${variableName} is not set. Copy .env.example to .env and fill in a local devenv test account (see e2e/README.md).`,
		);
	}
	return variableValue;
}
