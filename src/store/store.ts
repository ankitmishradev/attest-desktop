import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

import { features } from './registries/featureRegistry';
import { rootReducer } from './reducers';
import { defaultServices, type Services } from './storeServices';
import type { AppStartListening, Feature, RootState } from './types';

/**
 * Creates a store with every registered slice, thunk and listener.
 * Production code uses the shared `store` below; tests call this directly.
 *
 * @param preloadedState Starting state, e.g. restored settings or a test fixture.
 * @param services Disk and network access given to thunks and listeners; pass fakes in tests.
 *
 * @example
 * const testStore = setupStore({}, { settings: fakeSettings });
 */
export const setupStore = (
	preloadedState?: Partial<RootState>,
	services: Services = defaultServices
) => {
	const listeners = createListenerMiddleware({ extra: services });
	const startListening = listeners.startListening as AppStartListening;
	for (const feature of Object.values(features) as Feature[]) {
		feature.listeners?.(startListening);
	}

	return configureStore({
		reducer: rootReducer,
		preloadedState,
		middleware: (getDefaultMiddleware) =>
			getDefaultMiddleware({
				thunk: { extraArgument: services }
			}).prepend(listeners.middleware),
		devTools: import.meta.env.DEV
	});
};

/** The single store the running app uses (tests create their own with `setupStore`). */
export const store = setupStore();
