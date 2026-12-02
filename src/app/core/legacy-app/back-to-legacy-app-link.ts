import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { LEGACY_APP_PRIVATE_FILES_URL } from './legacy-app-contract';

@Component({
	selector: 'pw-back-to-legacy-app-link',
	imports: [MatButton],
	template: `<a matButton="outlined" [href]="legacyPrivateFilesUrl">I want to go back</a>`,
	styleUrl: './back-to-legacy-app-link.scss',
})
export class BackToLegacyAppLink {
	protected readonly legacyPrivateFilesUrl = LEGACY_APP_PRIVATE_FILES_URL;
}
