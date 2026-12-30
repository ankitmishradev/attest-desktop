import { isAnyOf } from '@reduxjs/toolkit';

import type { AppStartListening } from '../../types';
import {
	resetLayout,
	setPaneOpen,
	setPaneSize,
	togglePane
} from './layoutSlice';

/** Wait after the last change before saving, so dragging a pane saves once instead of on every pixel. */
const SAVE_DELAY_MS = 300;

/** Remembers the layout: saves it to settings once the user stops changing it. */
export const registerLayoutListeners = (startListening: AppStartListening) => {
	startListening({
		matcher: isAnyOf(togglePane, setPaneOpen, setPaneSize, resetLayout),
		effect: async (_, api) => {
			api.cancelActiveListeners();
			await api.delay(SAVE_DELAY_MS);
			await api.extra.settings.save('layout', api.getState().layout);
		}
	});
};
