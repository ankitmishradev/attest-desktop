import type { features } from '../registries/featureRegistry';
import type { RootState, SliceName, Slices } from '../types';

type Features = typeof features;

/** Any function; used where the exact action or thunk signature is not known. */
export type Fn = (...args: never[]) => unknown;

/** Actions after binding to `dispatch`: calling them dispatches immediately, so no `dispatch(...)` is needed. */
type BoundActions<A> = {
	[K in keyof A]: A[K] extends (...args: infer P) => infer R
		? (...args: P) => R
		: never;
};

/** Thunks after binding to `dispatch`: calling one starts it and returns its promise. */
type BoundThunks<T> = {
	[K in keyof T]: T[K] extends (...args: infer P) => infer Thunk
		? (
				...args: P
			) => Thunk extends (...inner: never[]) => infer R ? R : Thunk
		: never;
};

/** State of one slice, e.g. `SliceState<'layout'>` is `LayoutState`. */
export type SliceState<K extends SliceName> = RootState[K];

/** Dispatch-ready actions of one slice, e.g. `actions.togglePane('left')`. */
export type SliceActions<K extends SliceName> = BoundActions<
	Slices[K]['actions']
>;

/** Dispatch-ready thunks of one slice; empty when the slice has none. */
export type SliceThunks<K extends SliceName> = K extends keyof Features
	? BoundThunks<NonNullable<Features[K]['thunks']>>
	: Record<never, never>;

/**
 * What `useSlice('name')` returns.
 * `S` is the type of `state`: the whole slice, or whatever a selector picks.
 */
export interface SliceApi<K extends SliceName, S = SliceState<K>> {
	state: S;
	actions: SliceActions<K>;
	thunks: SliceThunks<K>;
}

/**
 * What `useSlice(['a', 'b'])` returns: each part is grouped by slice name,
 * e.g. `actions.layout.togglePane('left')`.
 */
export interface SlicesApi<N extends readonly SliceName[]> {
	state: { [K in N[number]]: SliceState<K> };
	actions: { [K in N[number]]: SliceActions<K> };
	thunks: { [K in N[number]]: SliceThunks<K> };
}

/** One slice's actions and thunks, already bound to `dispatch`. */
export interface Bundle {
	actions: Record<string, Fn>;
	thunks: Record<string, Fn>;
}
