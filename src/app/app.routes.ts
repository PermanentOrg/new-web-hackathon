import type { Routes } from '@angular/router';
import { authenticatedGuard } from './core/auth/authenticated-guard';

export const routes: Routes = [
	{
		path: '',
		canActivate: [authenticatedGuard],
		children: [
			{ path: '', pathMatch: 'full', redirectTo: 'dashboard' },
			{
				path: 'dashboard',
				title: 'My Dashboard · Permanent.org',
				loadComponent: () =>
					import('./features/dashboard/dashboard-page').then(
						(module) => module.DashboardPage,
					),
			},
		],
	},
	{ path: '**', redirectTo: '' },
];
