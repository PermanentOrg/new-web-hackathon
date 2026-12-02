import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { WidgetLoadState } from '../../../../shared/data-access/widget-load-state';
import type { OwnedArchiveListItem } from '../../data-access/owned-archive';
import { ArchiveListWidget, buildArchiveInitials } from './archive-list-widget';

const ownedArchives: OwnedArchiveListItem[] = [
	{
		archiveId: '1',
		name: 'Robert Friedman',
		createdAt: '2026-11-20T10:00:00Z',
		profileImageUrl: 'https://cdn.example.com/archive-1-200.jpg',
		openArchiveUrl: '/open-archive/1',
	},
	{
		archiveId: '2',
		name: 'Photography',
		createdAt: '2025-03-02T10:00:00Z',
		profileImageUrl: null,
		openArchiveUrl: '/open-archive/2',
	},
];

async function renderArchiveListWidget(
	ownedArchivesLoadState: WidgetLoadState<OwnedArchiveListItem[]>,
) {
	const fixture = TestBed.createComponent(ArchiveListWidget);
	fixture.componentRef.setInput('ownedArchivesLoadState', ownedArchivesLoadState);
	await fixture.whenStable();
	return fixture.nativeElement as HTMLElement;
}

describe('ArchiveListWidget', () => {
	it('lists each owned archive with its name and creation date', async () => {
		const element = await renderArchiveListWidget({ status: 'ready', value: ownedArchives });

		const renderedItems = [...element.querySelectorAll('.archive-list__item')];
		expect(renderedItems).toHaveLength(2);
		expect(renderedItems[0].querySelector('.archive-list__name')?.textContent).toContain(
			'The Robert Friedman Archive',
		);
		expect(renderedItems[0].querySelector('.archive-list__meta')?.textContent).toContain(
			'Created Nov 20, 2026',
		);
		expect(element.textContent).toContain('2 archives');
	});

	it('shows the profile image, or the initials when the archive has none', async () => {
		const element = await renderArchiveListWidget({ status: 'ready', value: ownedArchives });

		const renderedItems = [...element.querySelectorAll('.archive-list__item')];
		const profileImage = renderedItems[0].querySelector<HTMLImageElement>(
			'img.archive-list__avatar',
		);
		expect(profileImage?.getAttribute('src')).toBe('https://cdn.example.com/archive-1-200.jpg');
		expect(profileImage?.getAttribute('alt')).toBe('');
		expect(renderedItems[0].querySelector('.archive-list__avatar--initials')).toBeNull();
		expect(renderedItems[1].querySelector('img')).toBeNull();
		expect(renderedItems[1].querySelector('.archive-list__avatar--initials')?.textContent).toBe(
			'P',
		);
	});

	it('falls back to the initials when the profile image fails to load', async () => {
		const element = await renderArchiveListWidget({ status: 'ready', value: ownedArchives });
		const firstArchiveItem = element.querySelector('.archive-list__item');

		firstArchiveItem
			?.querySelector('img.archive-list__avatar')
			?.dispatchEvent(new Event('error'));
		await TestBed.inject(ApplicationRef).whenStable();

		expect(firstArchiveItem?.querySelector('img')).toBeNull();
		expect(
			firstArchiveItem?.querySelector('.archive-list__avatar--initials')?.textContent,
		).toBe('RF');
	});

	it('links each archive to its open-archive URL', async () => {
		const element = await renderArchiveListWidget({ status: 'ready', value: ownedArchives });

		const archiveLinks = [
			...element.querySelectorAll<HTMLAnchorElement>('a.archive-list__item'),
		];
		expect(archiveLinks.map((archiveLink) => archiveLink.getAttribute('href'))).toEqual([
			'/open-archive/1',
			'/open-archive/2',
		]);
	});

	it('asks to create an archive, with or without archives', async () => {
		for (const ownedArchivesValue of [ownedArchives, []]) {
			const fixture = TestBed.createComponent(ArchiveListWidget);
			fixture.componentRef.setInput('ownedArchivesLoadState', {
				status: 'ready',
				value: ownedArchivesValue,
			});
			let createArchiveRequestCount = 0;
			fixture.componentInstance.createArchiveRequested.subscribe(() => {
				createArchiveRequestCount += 1;
			});
			await fixture.whenStable();

			const createArchiveButton = (
				fixture.nativeElement as HTMLElement
			).querySelector<HTMLButtonElement>('.archive-list__create-archive');
			expect(createArchiveButton?.textContent.trim()).toBe('Create an Archive');
			createArchiveButton?.click();
			expect(createArchiveRequestCount).toBe(1);
		}
	});

	it('says so when the user owns no archives', async () => {
		const element = await renderArchiveListWidget({ status: 'ready', value: [] });

		expect(element.textContent).toContain("You don't own any archives yet.");
	});

	it('shows the error state', async () => {
		const element = await renderArchiveListWidget({ status: 'error' });

		expect(element.querySelector('[role="alert"]')?.textContent).toContain(
			"We couldn't load your archives.",
		);
	});
});

describe('buildArchiveInitials', () => {
	it.each([
		['Robert Friedman', 'RF'],
		['photography', 'P'],
		['  The   Family Barn ', 'TF'],
		['', ''],
	])('"%s" becomes "%s"', (archiveName, expectedInitials) => {
		expect(buildArchiveInitials(archiveName)).toBe(expectedInitials);
	});
});
