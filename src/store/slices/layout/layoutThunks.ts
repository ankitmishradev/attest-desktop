import { createAppThunk } from '../../helpers/createAppThunk';

import { hydrateLayout } from './layoutSlice';

/** Loads the saved layout and applies it. Resolves to `true` if something was saved, `false` on a first run. Call once at startup. */
export const loadLayout = createAppThunk(
	'layout/load',
	async (_: void, { dispatch, extra }) => {
		const saved = await extra.settings.load('layout');
		if (saved) dispatch(hydrateLayout(saved));
		return saved !== null;
	}
);
