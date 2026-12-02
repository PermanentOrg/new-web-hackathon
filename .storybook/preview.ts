import { applicationConfig, type Preview } from '@storybook/angular-vite';
import { provideMaterialSymbolsIcons } from '../src/app/core/icons/provide-material-symbols-icons';

const preview: Preview = {
	decorators: [applicationConfig({ providers: [provideMaterialSymbolsIcons()] })],
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
		a11y: {
			test: 'error',
		},
		layout: 'padded',
	},
};

export default preview;
