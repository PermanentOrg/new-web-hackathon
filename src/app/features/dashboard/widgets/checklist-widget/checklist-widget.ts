import { Component, computed, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import type { WidgetLoadState } from '../../../../shared/data-access/widget-load-state';
import { WidgetCard } from '../../../../shared/ui/widget-card/widget-card';
import type { ChecklistItem, ChecklistItemId } from '../../data-access/checklist-item';

const CHECKLIST_ITEM_ICON_BY_ID: Record<ChecklistItemId, string> = {
	archiveCreated: 'inventory_2',
	storageRedeemed: 'redeem',
	firstUpload: 'drive_folder_upload',
	archiveSteward: 'person',
	legacyContact: 'contact_page',
	archiveProfile: 'account_box',
	publishContent: 'public',
};

interface ChecklistHeadline {
	heading: string;
	subheading: string;
}

export function describeChecklistProgress(
	completedItemCount: number,
	totalItemCount: number,
): ChecklistHeadline {
	if (totalItemCount > 0 && completedItemCount === totalItemCount) {
		return { heading: 'All done! 🎉', subheading: 'Your archive is all set up' };
	}
	if (completedItemCount * 2 >= totalItemCount && completedItemCount > 0) {
		return { heading: 'Halfway there! 🔥', subheading: 'Keep going to unlock everything' };
	}
	return { heading: "Let's get started", subheading: 'A few steps to set up your archive' };
}

@Component({
	selector: 'pw-checklist-widget',
	imports: [MatIcon, WidgetCard],
	templateUrl: './checklist-widget.html',
	styleUrl: './checklist-widget.scss',
})
export class ChecklistWidget {
	public readonly checklistLoadState = input.required<WidgetLoadState<ChecklistItem[]>>();
	public readonly retryRequested = output();

	private readonly checklistItems = computed(() => {
		const checklistLoadState = this.checklistLoadState();
		return checklistLoadState.status === 'ready' ? checklistLoadState.value : [];
	});

	protected readonly checklistItemsCompletedFirst = computed(() =>
		[...this.checklistItems()]
			.sort(
				(firstItem, secondItem) =>
					Number(secondItem.completed) - Number(firstItem.completed),
			)
			.map((checklistItem) => ({
				...checklistItem,
				icon: CHECKLIST_ITEM_ICON_BY_ID[checklistItem.id] ?? 'check_box_outline_blank',
			})),
	);

	protected readonly checklistHeadline = computed((): ChecklistHeadline => {
		if (this.checklistLoadState().status !== 'ready') {
			return { heading: 'Your checklist', subheading: '' };
		}
		const checklistItems = this.checklistItems();
		const completedItemCount = checklistItems.filter(
			(checklistItem) => checklistItem.completed,
		).length;
		return describeChecklistProgress(completedItemCount, checklistItems.length);
	});
}
