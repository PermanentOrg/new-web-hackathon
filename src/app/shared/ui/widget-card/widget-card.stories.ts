import { type Meta, type StoryObj, argsToTemplate } from '@storybook/angular-vite';
import { WidgetCard } from './widget-card';

const meta: Meta<WidgetCard> = {
	title: 'Shared/Widget card',
	component: WidgetCard,
	args: {
		icon: 'checklist',
		heading: 'Widget heading',
		subheading: 'A short line about this widget',
		errorMessage: "We couldn't load this widget.",
	},
	render: (storyArgs) => ({
		props: storyArgs,
		styles: [':host { display: block; max-width: 564px; }'],
		template: `<pw-widget-card ${argsToTemplate(storyArgs)}><p>Widget content goes here.</p></pw-widget-card>`,
	}),
};

export default meta;
type Story = StoryObj<WidgetCard>;

export const Ready: Story = { args: { loadStatus: 'ready' } };

export const Loading: Story = { args: { loadStatus: 'loading' } };

export const LoadFailed: Story = { args: { loadStatus: 'error' } };
