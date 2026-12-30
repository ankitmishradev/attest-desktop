import type { LayoutState } from './slices/layout/types';

/**
 * Settings that survive an app restart, keyed by slice name.
 * Add a slice here when its state should be remembered.
 */
export interface PersistedSettings {
	layout: LayoutState;
}

/**
 * Reads and writes `PersistedSettings` on disk. The real version will go
 * through the main process; until then see `defaultServices`.
 *
 * @example
 * const saved = await settings.load('layout'); // LayoutState | null
 * await settings.save('layout', state.layout);
 */
export interface SettingsService {
	/** Returns the saved value, or `null` if nothing was saved yet. */
	load: <K extends keyof PersistedSettings>(
		key: K
	) => Promise<PersistedSettings[K] | null>;
	save: <K extends keyof PersistedSettings>(
		key: K,
		value: PersistedSettings[K]
	) => Promise<void>;
}

/**
 * Things thunks and listeners need from outside the store (disk, network).
 * They receive it as `extra`, so tests can pass fakes instead of the real ones.
 *
 * @example
 * createAppThunk('layout/load', async (_, { extra }) => extra.settings.load('layout'));
 */
export interface Services {
	settings: SettingsService;
}

/** Stand-in used until the settings IPC channel exists: loads nothing and saves nothing. */
export const defaultServices: Services = {
	settings: {
		load: () => Promise.resolve(null),
		save: () => Promise.resolve()
	}
};
