import { buildLegacyAppSwitchToArchiveUrl } from './legacy-app-contract';

describe('buildLegacyAppSwitchToArchiveUrl', () => {
	it('opens the private files of the given archive', () => {
		expect(buildLegacyAppSwitchToArchiveUrl('0001-0abc')).toBe(
			'/app/private?targetArchiveNbr=0001-0abc',
		);
	});

	it('encodes the archive number', () => {
		expect(buildLegacyAppSwitchToArchiveUrl('a&b c')).toBe(
			'/app/private?targetArchiveNbr=a%26b+c',
		);
	});
});
