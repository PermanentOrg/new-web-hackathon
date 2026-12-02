import type { Meta, StoryObj } from '@storybook/angular-vite';
import type { ChecklistItem } from '../../data-access/checklist-item';
import { ChecklistWidget } from './checklist-widget';

const allChecklistItems: ChecklistItem[] = [
	{ id: 'archiveCreated', title: 'Create your first archive', completed: true },
	{ id: 'storageRedeemed', title: 'Redeem free storage', completed: true },
	{ id: 'legacyContact', title: 'Assign a Legacy Contact', completed: false },
	{ id: 'archiveSteward', title: 'Assign an Archive Steward', completed: false },
	{ id: 'archiveProfile', title: 'Update Archive Profile', completed: true },
	{ id: 'firstUpload', title: 'Upload first file', completed: true },
	{ id: 'publishContent', title: 'Publish your archive', completed: false },
];

const meta: Meta<ChecklistWidget> = {
	title: 'Dashboard/Checklist widget',
	component: ChecklistWidget,
	decorators: [
		(story) => ({ ...story(), styles: [':host { display: block; max-width: 564px; }'] }),
	],
};

export default meta;
type Story = StoryObj<ChecklistWidget>;

export const HalfwayThere: Story = {
	args: { checklistLoadState: { status: 'ready', value: allChecklistItems } },
};

export const JustStarted: Story = {
	args: {
		checklistLoadState: {
			status: 'ready',
			value: allChecklistItems.map((checklistItem) => ({
				...checklistItem,
				completed: false,
			})),
		},
	},
};

export const AllDone: Story = {
	args: {
		checklistLoadState: {
			status: 'ready',
			value: allChecklistItems.map((checklistItem) => ({
				...checklistItem,
				completed: true,
			})),
		},
	},
};

export const Loading: Story = {
	args: { checklistLoadState: { status: 'loading' } },
};

export const LoadFailed: Story = {
	args: { checklistLoadState: { status: 'error' } },
};
