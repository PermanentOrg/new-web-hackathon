import { Component, inject } from '@angular/core';
import { BackToLegacyAppLink } from '../../core/legacy-app/back-to-legacy-app-link';
import { DashboardFacade } from './data-access/dashboard-facade';
import { ArchiveListWidget } from './widgets/archive-list-widget/archive-list-widget';
import { ChecklistWidget } from './widgets/checklist-widget/checklist-widget';

@Component({
	selector: 'pw-dashboard-page',
	imports: [ArchiveListWidget, BackToLegacyAppLink, ChecklistWidget],
	providers: [DashboardFacade],
	template: `
		<header class="dashboard-page__header">
			<h1 class="dashboard-page__title">My Dashboard</h1>
			<pw-back-to-legacy-app-link />
		</header>
		<div class="dashboard-page__widgets">
			<pw-archive-list-widget
				[ownedArchivesLoadState]="dashboardFacade.ownedArchivesLoadState()"
				(retryRequested)="dashboardFacade.reloadOwnedArchives()"
			/>
			<pw-checklist-widget
				[checklistLoadState]="dashboardFacade.checklistLoadState()"
				(retryRequested)="dashboardFacade.reloadChecklist()"
			/>
		</div>
	`,
	styleUrl: './dashboard-page.scss',
})
export class DashboardPage {
	protected readonly dashboardFacade = inject(DashboardFacade);
}
