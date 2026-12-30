import { combineReducers } from '@reduxjs/toolkit';

import { slices } from './registries/sliceRegistry';

const reducers = Object.fromEntries(
	Object.entries(slices).map(([name, slice]) => [name, slice.reducer])
);

/** Combines all registered slices into one reducer. */
export const rootReducer = combineReducers(reducers);
