import type { Feature, SliceName } from '../types';
import { layoutFeature } from '../slices/layout/layoutFeature';

/**
 * The thunks and listeners of each slice, listed under the slice's name.
 * A slice with neither is simply left out.
 *
 * @example
 * export const features = { layout: layoutFeature, session: sessionFeature };
 */
export const features = {
	layout: layoutFeature
} as const satisfies Partial<Record<SliceName, Feature>>;
