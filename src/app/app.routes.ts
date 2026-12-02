import type { Routes } from '@angular/router';
import { authenticatedGuard } from './core/auth/authenticated-guard';

export const routes: Routes = [
	{
		path: '',
		pathMatch: 'full',
		canActivate: [authenticatedGuard],
		children: [],
	},
	{ path: '**', redirectTo: '' },
];
