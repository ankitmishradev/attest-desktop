import { useDispatch } from 'react-redux';

import type { AppDispatch } from '../types';

/** `useDispatch` that knows about this store, so thunks can be dispatched with correct types. Prefer `useSlice` for normal use. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
