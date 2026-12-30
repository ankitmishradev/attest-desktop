import { useCallback } from 'react';

import { useSlice, type PaneName } from '@/src/store';

/**
 * Convenience hook for one pane: its `open` and `size`, plus `toggle()` and `setSize(px)`.
 *
 * @example
 * const { open, size, toggle } = usePane('left');
 */
export const usePane = (pane: PaneName) => {
	const { state, actions } = useSlice('layout', (layout) => layout[pane]);

	const toggle = useCallback(() => actions.togglePane(pane), [actions, pane]);
	const setSize = useCallback(
		(size: number) => actions.setPaneSize({ pane, size }),
		[actions, pane]
	);

	return { ...state, toggle, setSize };
};
