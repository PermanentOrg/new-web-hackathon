export function createInMemoryStorage(initialEntries: Record<string, string> = {}): Storage {
	const storedEntries = new Map(Object.entries(initialEntries));
	return {
		get length() {
			return storedEntries.size;
		},
		clear: () => storedEntries.clear(),
		getItem: (key) => storedEntries.get(key) ?? null,
		key: (index) => [...storedEntries.keys()][index] ?? null,
		removeItem: (key) => storedEntries.delete(key),
		setItem: (key, value) => storedEntries.set(key, value),
	};
}
