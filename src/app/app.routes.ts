import type { Routes } from '@angular/router';
import { authenticatedGuard } from './core/auth/authenticated-guard';

export const routes: Routes = [
	{
		path: '',
		canActivate: [authenticatedGuard],
		loadComponent: () => import('./core/layout/app-shell').then((module) => module.AppShell),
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
