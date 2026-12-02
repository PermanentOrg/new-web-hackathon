import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { WidgetLoadStatus } from '../../data-access/widget-load-state';
import { WidgetCard } from './widget-card';

@Component({
	imports: [WidgetCard],
	template: `
		<pw-widget-card
			icon="checklist"
			heading="Widget heading"
			subheading="Widget subheading"
			errorMessage="Something went wrong."
			[loadStatus]="loadStatus()"
			(retryRequested)="retryRequestCount = retryRequestCount + 1"
		>
			<p class="projected-content">Loaded content</p>
		</pw-widget-card>
	`,
})
class WidgetCardHost {
	public readonly loadStatus = signal<WidgetLoadStatus>('loading');
	public retryRequestCount = 0;
}

async function renderWidgetCard(loadStatus: WidgetLoadStatus) {
	const fixture = TestBed.createComponent(WidgetCardHost);
	fixture.componentInstance.loadStatus.set(loadStatus);
	await fixture.whenStable();
	return { fixture, element: fixture.nativeElement as HTMLElement };
}

describe('WidgetCard', () => {
	it('shows the heading and subheading', async () => {
		const { element } = await renderWidgetCard('ready');

		expect(element.querySelector('h2')?.textContent).toContain('Widget heading');
		expect(element.textContent).toContain('Widget subheading');
	});

	it('shows a progress bar while loading, without the content', async () => {
		const { element } = await renderWidgetCard('loading');

		expect(element.querySelector('mat-progress-bar')).not.toBeNull();
		expect(element.querySelector('.projected-content')).toBeNull();
	});

	it('shows the projected content when ready', async () => {
		const { element } = await renderWidgetCard('ready');

		expect(element.querySelector('.projected-content')?.textContent).toContain(
			'Loaded content',
		);
	});

	it('shows the error message and asks for a retry', async () => {
		const { fixture, element } = await renderWidgetCard('error');

		expect(element.querySelector('[role="alert"]')?.textContent).toContain(
			'Something went wrong.',
		);
		element.querySelector('button')?.click();
		expect(fixture.componentInstance.retryRequestCount).toBe(1);
	});
});
