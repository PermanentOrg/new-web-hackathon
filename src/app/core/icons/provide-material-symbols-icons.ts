import { type EnvironmentProviders, inject, provideAppInitializer } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';

export function provideMaterialSymbolsIcons(): EnvironmentProviders {
	return provideAppInitializer(() => {
		inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-outlined');
	});
}
