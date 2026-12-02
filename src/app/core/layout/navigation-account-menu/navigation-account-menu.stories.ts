import { type Meta, type StoryObj, argsToTemplate } from '@storybook/angular-vite';
import { NavigationAccountMenu } from './navigation-account-menu';

const meta: Meta<NavigationAccountMenu> = {
	title: 'Core/Navigation account menu',
	component: NavigationAccountMenu,
	render: (storyArgs) => ({
		props: storyArgs,
		styles: [
			':host { display: block; width: var(--pw-navigation-width); box-sizing: border-box; padding: var(--pw-navigation-padding); background: var(--pw-gradient-navigation); }',
		],
		template: `<pw-navigation-account-menu ${argsToTemplate(storyArgs)} />`,
	}),
};

export default meta;
type Story = StoryObj<NavigationAccountMenu>;

export const Ready: Story = {
	args: {
		currentAccountLoadState: {
			status: 'ready',
			value: {
				fullName: 'Robert Friedman',
				primaryEmail: { address: 'robert@friedman.com' },
			},
		},
	},
};

export const NoName: Story = {
	args: {
		currentAccountLoadState: {
			status: 'ready',
			value: { fullName: null, primaryEmail: { address: 'robert@friedman.com' } },
		},
	},
};

export const Loading: Story = { args: { currentAccountLoadState: { status: 'loading' } } };

export const LoadFailed: Story = { args: { currentAccountLoadState: { status: 'error' } } };
