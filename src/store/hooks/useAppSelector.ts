import { useSelector } from 'react-redux';

import type { RootState } from '../types';

/**
 * `useSelector` that knows the shape of the state.
 * Use it for one-off reads that don't belong to a single slice; otherwise prefer `useSlice`.
 *
 * @example
 * const leftOpen = useAppSelector((root) => root.layout.left.open);
 */
export const useAppSelector = useSelector.withTypes<RootState>();
