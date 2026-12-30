import type { TypedStartListening } from '@reduxjs/toolkit';

import type { AppThunkDispatch, ThunkMap } from './helpers/types';
import type { slices } from './registries/sliceRegistry';
import type { Services } from './storeServices';
import type { setupStore } from './store';

/** All slices of the store, keyed by name (`{ layout: layoutSlice, ... }`). */
export type Slices = typeof slices;

/** The name of a registered slice, e.g. `'layout'`. It is also that slice's key in the state. */
export type SliceName = keyof Slices;

/**
 * The shape of the whole store state, built from the registered slices.
 *
 * @example
 * // RootState = { layout: LayoutState }
 * const left = getState().layout.left;
 */
export type RootState = {
	[K in SliceName]: ReturnType<Slices[K]['getInitialState']>;
};

/**
 * Everything a slice owns besides its state: its async operations (`thunks`)
 * and its automatic reactions (`listeners`). Both are optional.
 */
export interface Feature<T extends ThunkMap = ThunkMap> {
	/** Async operations the component can start, e.g. `{ loadLayout }`. */
	thunks?: T;
	/** Called once when the store is created, to register this slice's reactions. */
	listeners?: (startListening: AppStartListening) => void;
}

/** The type of the store, for helpers that receive one. */
export type AppStore = ReturnType<typeof setupStore>;

/** `dispatch` for this store; it accepts plain actions and thunks. */
export type AppDispatch = AppStore['dispatch'];

/**
 * The function a feature uses to register a listener, a piece of code that
 * runs automatically after matching actions (for example, saving to disk).
 */
export type AppStartListening = TypedStartListening<
	RootState,
	AppThunkDispatch,
	Services
>;
