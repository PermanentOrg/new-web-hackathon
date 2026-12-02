import type { Meta, StoryObj } from '@storybook/angular-vite';
import type { OwnedArchiveListItem } from '../../data-access/owned-archive';
import { ArchiveListWidget } from './archive-list-widget';

const STORY_PROFILE_IMAGE_URL = `data:image/svg+xml,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#4a6fa5"/><circle cx="20" cy="15" r="7" fill="#f4f6fd"/><rect x="8" y="25" width="24" height="15" rx="12" fill="#f4f6fd"/></svg>',
)}`;

function buildStoryArchive(
	archiveId: string,
	name: string,
	createdAt: string,
	profileImageUrl: string | null = null,
): OwnedArchiveListItem {
	return { archiveId, name, createdAt, profileImageUrl, openArchiveUrl: `#archive-${archiveId}` };
}

const meta: Meta<ArchiveListWidget> = {
	title: 'Dashboard/Archive list widget',
	component: ArchiveListWidget,
	decorators: [
		(story) => ({ ...story(), styles: [':host { display: block; max-width: 564px; }'] }),
	],
};

export default meta;
type Story = StoryObj<ArchiveListWidget>;

export const SeveralArchives: Story = {
	args: {
		ownedArchivesLoadState: {
			status: 'ready',
			value: [
				buildStoryArchive(
					'1',
					'Robert Friedman',
					'2026-11-20T10:00:00Z',
					STORY_PROFILE_IMAGE_URL,
				),
				buildStoryArchive('2', 'Photography', '2025-03-02T10:00:00Z'),
				buildStoryArchive('3', 'Family Barn', '2024-07-14T10:00:00Z'),
			],
		},
	},
};

export const OneArchive: Story = {
	args: {
		ownedArchivesLoadState: {
			status: 'ready',
			value: [buildStoryArchive('1', 'Robert Friedman', '2026-11-20T10:00:00Z')],
		},
	},
};

export const NoArchives: Story = {
	args: { ownedArchivesLoadState: { status: 'ready', value: [] } },
};

export const Loading: Story = {
	args: { ownedArchivesLoadState: { status: 'loading' } },
};

export const LoadFailed: Story = {
	args: { ownedArchivesLoadState: { status: 'error' } },
};
