import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { buildStelaApiUrl } from '../../../core/stela/stela-api-url';
import type { ChecklistResponseBody } from './checklist-item';
import {
	DashboardFacade,
	GENERATING_AVATAR_POLL_INTERVAL_MILLISECONDS,
	GENERATING_AVATAR_POLL_LIMIT_MILLISECONDS,
	OWNED_ARCHIVES_PAGE_SIZE,
	isArchiveAvatarStillGenerating,
	pickSmallestArchiveThumbnailUrl,
} from './dashboard-facade';
import type { ArchiveSearchResponseBody, OwnedArchive } from './owned-archive';

const CHECKLIST_URL = buildStelaApiUrl('/events/checklist');
async function settleHttpResources(): Promise<void> {
	await TestBed.inject(ApplicationRef).whenStable();
}

const OWNED_ARCHIVES_URL = `${buildStelaApiUrl('/archives')}?callerMembershipRole=owner&pageSize=${OWNED_ARCHIVES_PAGE_SIZE}`;

const checklistResponseBody: ChecklistResponseBody = {
	checklistItems: [{ id: 'archiveCreated', title: 'Create your first archive', completed: true }],
};

const NO_THUMBNAIL_URLS: OwnedArchive['thumbnailUrls'] = {
	width200: null,
	width500: null,
	width1000: null,
	width2000: null,
};

const archiveWithAvatarStillGenerating: OwnedArchive = {
	archiveId: '2',
	archiveNbr: '0002-0def',
	name: 'Photography',
	createdAt: '2026-12-01T10:00:00Z',
	status: 'status.archive.gen_avatar',
	thumbnailUrls: NO_THUMBNAIL_URLS,
};

const ownedArchivesResponseBody: ArchiveSearchResponseBody = {
	items: [
		{
			archiveId: '1',
			archiveNbr: '0001-0abc',
			name: 'Robert Friedman',
			createdAt: '2026-11-20T10:00:00Z',
			status: 'status.generic.ok',
			thumbnailUrls: {
				width200: 'https://cdn.example.com/archive-1-200.jpg',
				width500: 'https://cdn.example.com/archive-1-500.jpg',
				width1000: null,
				width2000: null,
			},
		},
	],
	pagination: { totalPages: 1 },
};

describe('DashboardFacade', () => {
	let dashboardFacade: DashboardFacade;
	let httpTestingController: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting(), DashboardFacade],
		});
		dashboardFacade = TestBed.inject(DashboardFacade);
		httpTestingController = TestBed.inject(HttpTestingController);
		TestBed.tick();
	});

	afterEach(() => httpTestingController.verify());

	it('starts both widgets in the loading state', () => {
		expect(dashboardFacade.checklistLoadState()).toEqual({ status: 'loading' });
		expect(dashboardFacade.ownedArchivesLoadState()).toEqual({ status: 'loading' });
		httpTestingController.expectOne(CHECKLIST_URL).flush(checklistResponseBody);
		httpTestingController.expectOne(OWNED_ARCHIVES_URL).flush(ownedArchivesResponseBody);
	});

	it('exposes the checklist items once stela answers', async () => {
		httpTestingController.expectOne(CHECKLIST_URL).flush(checklistResponseBody);
		httpTestingController.expectOne(OWNED_ARCHIVES_URL).flush(ownedArchivesResponseBody);
		await settleHttpResources();

		expect(dashboardFacade.checklistLoadState()).toEqual({
			status: 'ready',
			value: checklistResponseBody.checklistItems,
		});
	});

	it('marks the archive step as done even when stela reports it open', async () => {
		httpTestingController.expectOne(CHECKLIST_URL).flush({
			checklistItems: [
				{ id: 'archiveCreated', title: 'Create your first archive', completed: false },
				{ id: 'firstUpload', title: 'Upload first file', completed: false },
			],
		} satisfies ChecklistResponseBody);
		httpTestingController.expectOne(OWNED_ARCHIVES_URL).flush(ownedArchivesResponseBody);
		await settleHttpResources();

		expect(dashboardFacade.checklistLoadState()).toEqual({
			status: 'ready',
			value: [
				{ id: 'archiveCreated', title: 'Create your first archive', completed: true },
				{ id: 'firstUpload', title: 'Upload first file', completed: false },
			],
		});
	});

	it('asks stela only for archives the caller owns, each linking to that archive in the old app', async () => {
		httpTestingController.expectOne(CHECKLIST_URL).flush(checklistResponseBody);
		const ownedArchivesRequest = httpTestingController.expectOne(OWNED_ARCHIVES_URL);
		expect(ownedArchivesRequest.request.params.get('callerMembershipRole')).toBe('owner');
		ownedArchivesRequest.flush(ownedArchivesResponseBody);
		await settleHttpResources();

		expect(dashboardFacade.ownedArchivesLoadState()).toEqual({
			status: 'ready',
			value: [
				{
					archiveId: '1',
					name: 'Robert Friedman',
					createdAt: '2026-11-20T10:00:00Z',
					profileImageUrl: 'https://cdn.example.com/archive-1-200.jpg',
					openArchiveUrl: '/app/private?targetArchiveNbr=0001-0abc',
				},
			],
		});
	});

	it('reports an error and recovers after a reload', async () => {
		httpTestingController
			.expectOne(CHECKLIST_URL)
			.flush({}, { status: 500, statusText: 'Server Error' });
		httpTestingController.expectOne(OWNED_ARCHIVES_URL).flush(ownedArchivesResponseBody);
		await settleHttpResources();
		expect(dashboardFacade.checklistLoadState()).toEqual({ status: 'error' });

		dashboardFacade.reloadChecklist();
		TestBed.tick();
		httpTestingController.expectOne(CHECKLIST_URL).flush(checklistResponseBody);
		await settleHttpResources();

		expect(dashboardFacade.checklistLoadState().status).toBe('ready');
	});

	describe('while an archive avatar is still being generated', () => {
		const ANGULAR_SCHEDULER_SETTLE_MILLISECONDS = 10;

		beforeEach(() => {
			vi.useFakeTimers();
		});

		afterEach(() => {
			vi.useRealTimers();
		});

		async function settleHttpResourcesUnderFakeTimers(): Promise<void> {
			const applicationStable = TestBed.inject(ApplicationRef).whenStable();
			await vi.advanceTimersByTimeAsync(ANGULAR_SCHEDULER_SETTLE_MILLISECONDS);
			await applicationStable;
		}

		async function answerOwnedArchives(ownedArchives: OwnedArchive[]): Promise<void> {
			httpTestingController
				.expectOne(OWNED_ARCHIVES_URL)
				.flush({ items: ownedArchives, pagination: { totalPages: 1 } });
			await settleHttpResourcesUnderFakeTimers();
		}

		async function waitOnePollInterval(): Promise<void> {
			await vi.advanceTimersByTimeAsync(GENERATING_AVATAR_POLL_INTERVAL_MILLISECONDS);
			TestBed.tick();
		}

		it('reloads the archives every interval until the avatar arrives', async () => {
			httpTestingController.expectOne(CHECKLIST_URL).flush(checklistResponseBody);
			await answerOwnedArchives([archiveWithAvatarStillGenerating]);

			await waitOnePollInterval();
			await answerOwnedArchives([archiveWithAvatarStillGenerating]);

			await waitOnePollInterval();
			await answerOwnedArchives([
				{
					...archiveWithAvatarStillGenerating,
					status: 'status.generic.ok',
					thumbnailUrls: {
						...NO_THUMBNAIL_URLS,
						width200: 'https://cdn.example.com/archive-2-200.jpg',
					},
				},
			]);

			const ownedArchivesLoadState = dashboardFacade.ownedArchivesLoadState();
			expect(
				ownedArchivesLoadState.status === 'ready' && ownedArchivesLoadState.value[0],
			).toMatchObject({ profileImageUrl: 'https://cdn.example.com/archive-2-200.jpg' });

			await waitOnePollInterval();
			httpTestingController.expectNone(OWNED_ARCHIVES_URL);
		});

		it('does not reload when every avatar is ready', async () => {
			httpTestingController.expectOne(CHECKLIST_URL).flush(checklistResponseBody);
			await answerOwnedArchives(ownedArchivesResponseBody.items);

			await waitOnePollInterval();
			httpTestingController.expectNone(OWNED_ARCHIVES_URL);
		});

		async function pollUntilTheLimit(): Promise<void> {
			const pollCountWithinLimit =
				GENERATING_AVATAR_POLL_LIMIT_MILLISECONDS /
				GENERATING_AVATAR_POLL_INTERVAL_MILLISECONDS;
			for (let pollNumber = 1; pollNumber <= pollCountWithinLimit; pollNumber += 1) {
				await waitOnePollInterval();
				await answerOwnedArchives([archiveWithAvatarStillGenerating]);
			}
		}

		it('stops reloading after one minute', async () => {
			httpTestingController.expectOne(CHECKLIST_URL).flush(checklistResponseBody);
			await answerOwnedArchives([archiveWithAvatarStillGenerating]);

			await pollUntilTheLimit();

			await waitOnePollInterval();
			httpTestingController.expectNone(OWNED_ARCHIVES_URL);
		});

		it('polls for another minute after a manual reload', async () => {
			httpTestingController.expectOne(CHECKLIST_URL).flush(checklistResponseBody);
			await answerOwnedArchives([archiveWithAvatarStillGenerating]);
			await pollUntilTheLimit();

			dashboardFacade.reloadOwnedArchives();
			TestBed.tick();
			await answerOwnedArchives([archiveWithAvatarStillGenerating]);

			await waitOnePollInterval();
			await answerOwnedArchives([archiveWithAvatarStillGenerating]);
		});
	});
});

describe('isArchiveAvatarStillGenerating', () => {
	it.each(['status.archive.gen_avatar', 'generate-avatar'])(
		'is true for status "%s" with no thumbnail',
		(archiveStatus) => {
			expect(
				isArchiveAvatarStillGenerating({
					...archiveWithAvatarStillGenerating,
					status: archiveStatus,
				}),
			).toBe(true);
		},
	);

	it('is false once a thumbnail exists, even before the status changes', () => {
		expect(
			isArchiveAvatarStillGenerating({
				...archiveWithAvatarStillGenerating,
				thumbnailUrls: {
					...NO_THUMBNAIL_URLS,
					width500: 'https://cdn.example.com/500.jpg',
				},
			}),
		).toBe(false);
	});

	it('is false for an archive that is ok without a thumbnail', () => {
		expect(
			isArchiveAvatarStillGenerating({
				...archiveWithAvatarStillGenerating,
				status: 'status.generic.ok',
			}),
		).toBe(false);
	});
});

describe('pickSmallestArchiveThumbnailUrl', () => {
	it('picks the smallest thumbnail stela has', () => {
		expect(
			pickSmallestArchiveThumbnailUrl({
				width200: null,
				width500: 'https://cdn.example.com/500.jpg',
				width1000: 'https://cdn.example.com/1000.jpg',
				width2000: null,
			}),
		).toBe('https://cdn.example.com/500.jpg');
	});

	it('returns null while the archive has no thumbnail yet', () => {
		expect(
			pickSmallestArchiveThumbnailUrl({
				width200: null,
				width500: null,
				width1000: null,
				width2000: null,
			}),
		).toBeNull();
	});
});
