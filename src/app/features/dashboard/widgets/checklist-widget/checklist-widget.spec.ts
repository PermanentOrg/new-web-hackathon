import { TestBed } from '@angular/core/testing';
import type { WidgetLoadState } from '../../../../shared/data-access/widget-load-state';
import type { ChecklistItem } from '../../data-access/checklist-item';
import { ChecklistWidget, describeChecklistProgress } from './checklist-widget';

const checklistItems: ChecklistItem[] = [
	{ id: 'legacyContact', title: 'Assign a Legacy Contact', completed: false },
	{ id: 'archiveCreated', title: 'Create your first archive', completed: true },
	{ id: 'firstUpload', title: 'Upload first file', completed: true },
];

async function renderChecklistWidget(checklistLoadState: WidgetLoadState<ChecklistItem[]>) {
	const fixture = TestBed.createComponent(ChecklistWidget);
	fixture.componentRef.setInput('checklistLoadState', checklistLoadState);
	await fixture.whenStable();
	return fixture.nativeElement as HTMLElement;
}

describe('ChecklistWidget', () => {
	it('lists completed items first, struck through and marked done', async () => {
		const element = await renderChecklistWidget({ status: 'ready', value: checklistItems });

		const renderedItems = [...element.querySelectorAll('.checklist__item')];
		expect(
			renderedItems.map((item) => item.querySelector('.checklist__item-title')?.textContent),
		).toEqual(['Create your first archive', 'Upload first file', 'Assign a Legacy Contact']);
		expect(renderedItems[0].classList).toContain('checklist__item--completed');
		expect(renderedItems[0].textContent).toContain('Done');
		expect(renderedItems[2].classList).not.toContain('checklist__item--completed');
		expect(renderedItems[2].textContent).not.toContain('Done');
	});

	it('describes the progress in the heading', async () => {
		const element = await renderChecklistWidget({ status: 'ready', value: checklistItems });

		expect(element.querySelector('h2')?.textContent).toContain('Halfway there!');
	});

	it('shows the error state', async () => {
		const element = await renderChecklistWidget({ status: 'error' });

		expect(element.querySelector('[role="alert"]')?.textContent).toContain(
			"We couldn't load your checklist.",
		);
	});
});

describe('describeChecklistProgress', () => {
	it.each([
		[0, 7, "Let's get started"],
		[3, 7, "Let's get started"],
		[4, 7, 'Halfway there! 🔥'],
		[7, 7, 'All done! 🎉'],
		[0, 0, "Let's get started"],
	])('%i of %i done reads "%s"', (completedItemCount, totalItemCount, expectedHeading) => {
		expect(describeChecklistProgress(completedItemCount, totalItemCount).heading).toBe(
			expectedHeading,
		);
	});
});
