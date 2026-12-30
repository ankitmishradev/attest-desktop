import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';

import type { RootState } from '../types';
import type { Services } from '../storeServices';

/** A function like `loadLayout` that takes an argument and returns an async operation to run. */
export type ThunkCreator = (
	arg: never
) => (dispatch: never, getState: never, extra: never) => unknown;

/** A set of thunks by name, e.g. `{ loadLayout, saveLayout }`. */
export type ThunkMap = Record<string, ThunkCreator>;

/** A `dispatch` that accepts both plain actions and thunks, and knows the store's state and services. */
export type AppThunkDispatch = ThunkDispatch<
	RootState,
	Services,
	UnknownAction
>;
