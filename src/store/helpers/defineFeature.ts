import type { Feature } from '../types';

import type { ThunkMap } from './types';

/**
 * Groups one slice's thunks and listeners, keeping their exact types so
 * `useSlice` can offer them with full autocomplete.
 *
 * @example
 * export const sessionFeature = defineFeature({
 *   thunks: { signIn },
 *   listeners: registerSessionListeners
 * });
 */
export const defineFeature = <T extends ThunkMap = Record<never, never>>(
	feature: Feature<T>
) => feature;
