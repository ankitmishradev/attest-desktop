import { layoutSlice } from '../slices/layout/layoutSlice';

/**
 * Every slice of the store. The key is the name used in `useSlice('layout')`
 * and in the state (`state.layout`), so it must match the slice's own `name`.
 *
 * @example
 * export const slices = { layout: layoutSlice, session: sessionSlice } as const;
 */
export const slices = {
	layout: layoutSlice
} as const;
