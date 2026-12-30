import { useMemo } from 'react';
import { shallowEqual } from 'react-redux';

import { features } from '../registries/featureRegistry';
import { slices } from '../registries/sliceRegistry';
import type { Feature, SliceName, AppDispatch } from '../types';

import type { Bundle, Fn, SliceApi, SlicesApi, SliceState } from './types';
import { useAppDispatch } from './useAppDispatch';
import { useAppSelector } from './useAppSelector';

/** Turns action or thunk creators into functions that dispatch themselves when called. */
const bindAll = (
	creators: Record<string, Fn> | undefined,
	dispatch: AppDispatch
) =>
	Object.fromEntries(
		Object.entries(creators ?? {}).map(([key, creator]) => [
			key,
			(...args: never[]) => dispatch(creator(...args) as never)
		])
	) as Record<string, Fn>;

const bundleCache = new WeakMap<AppDispatch, Map<SliceName, Bundle>>();

/**
 * Returns a slice's dispatch-ready actions and thunks. They are created once
 * per store and reused, so they are safe in dependency arrays and memoized
 * components (the same function every render).
 */
const getBundle = (dispatch: AppDispatch, name: SliceName): Bundle => {
	let byName = bundleCache.get(dispatch);
	if (!byName) {
		byName = new Map<SliceName, Bundle>();
		bundleCache.set(dispatch, byName);
	}
	let bundle = byName.get(name);
	if (!bundle) {
		const thunks = (features as Record<string, Feature>)[name]?.thunks;
		bundle = {
			actions: bindAll(slices[name].actions, dispatch),
			thunks: bindAll(thunks, dispatch)
		};
		byName.set(name, bundle);
	}
	return bundle;
};

/**
 * The one hook for working with the store: gives a slice's data and everything that changes it.
 * The component re-renders only when the data it asked for changes.
 *
 * @example
 * // Whole slice
 * const { state, actions, thunks } = useSlice('layout');
 * actions.togglePane('left');
 * void thunks.loadLayout();
 *
 * @example
 * // Only a part of the slice: re-renders only when `open` changes
 * const { state: isLeftOpen } = useSlice('layout', (layout) => layout.left.open);
 *
 * @example
 * // Several slices: results are grouped by slice name
 * const { state, actions } = useSlice(['layout', 'session']);
 * actions.session.signOut();
 */
export function useSlice<K extends SliceName>(name: K): SliceApi<K>;
export function useSlice<K extends SliceName, R>(
	name: K,
	selector: (state: SliceState<K>) => R,
	equalityFn?: (a: R, b: R) => boolean
): SliceApi<K, R>;
export function useSlice<const N extends readonly SliceName[]>(
	names: N
): SlicesApi<N>;
export function useSlice(
	input: SliceName | readonly SliceName[],
	selector?: (state: never) => unknown,
	equalityFn?: (a: unknown, b: unknown) => boolean
) {
	const dispatch = useAppDispatch();
	const names = typeof input === 'string' ? [input] : input;
	const isMulti = typeof input !== 'string';
	const key = names.join('|');

	const state = useAppSelector(
		(root) => {
			if (isMulti) {
				return Object.fromEntries(
					names.map((name) => [name, root[name]])
				);
			}
			const slice = root[input];
			return selector ? selector(slice as never) : slice;
		},
		isMulti ? shallowEqual : equalityFn
	);

	const bound = useMemo(() => {
		if (!isMulti) return getBundle(dispatch, input);
		const actions: Record<string, unknown> = {};
		const thunks: Record<string, unknown> = {};
		for (const name of names) {
			const bundle = getBundle(dispatch, name);
			actions[name] = bundle.actions;
			thunks[name] = bundle.thunks;
		}
		return { actions, thunks };
		// `key` stands in for `names`, which is a new array on every render
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch, key]);

	return useMemo(() => ({ state, ...bound }), [state, bound]);
}
