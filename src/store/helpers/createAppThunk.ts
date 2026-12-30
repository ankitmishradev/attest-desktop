import { createAsyncThunk } from '@reduxjs/toolkit';

import type { Services } from '../storeServices';
import type { RootState } from '../types';

import type { AppThunkDispatch } from './types';

/**
 * Use this instead of `createAsyncThunk` to write an async operation.
 * Inside it, `getState()`, `dispatch` and `extra` (the services) are already typed.
 *
 * @example
 * export const loadLayout = createAppThunk('layout/load', async (_: void, { extra }) => {
 *   return extra.settings.load('layout');
 * });
 */
export const createAppThunk = createAsyncThunk.withTypes<{
	state: RootState;
	dispatch: AppThunkDispatch;
	extra: Services;
}>();
