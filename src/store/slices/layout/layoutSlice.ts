import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { AppConfig } from '@/src/config';

import type { LayoutState, PaneName } from './types';

const { pane: paneLimits } = AppConfig.measurements;

const getInitialState = (): LayoutState => ({
	left: { open: true, size: paneLimits.left.initial },
	right: { open: true, size: paneLimits.right.initial },
	bottom: { open: true, size: paneLimits.bottom.initial }
});

const clampSize = (pane: PaneName, size: number) =>
	Math.min(paneLimits[pane].max, Math.max(paneLimits[pane].min, size));

/**
 * Open/closed state and size of the left, right and bottom panes.
 * Sizes are always kept within the limits in `MeasurementConfigs.pane`.
 */
export const layoutSlice = createSlice({
	name: 'layout',
	initialState: getInitialState,
	reducers: {
		/** Opens a closed pane or closes an open one: `togglePane('left')`. */
		togglePane: (state, action: PayloadAction<PaneName>) => {
			state[action.payload].open = !state[action.payload].open;
		},
		/** Sets a pane open or closed explicitly: `setPaneOpen({ pane: 'left', open: false })`. */
		setPaneOpen: (
			state,
			action: PayloadAction<{ pane: PaneName; open: boolean }>
		) => {
			state[action.payload.pane].open = action.payload.open;
		},
		/** Resizes a pane; values outside its min/max are clamped: `setPaneSize({ pane: 'left', size: 300 })`. */
		setPaneSize: (
			state,
			action: PayloadAction<{ pane: PaneName; size: number }>
		) => {
			const { pane, size } = action.payload;
			state[pane].size = clampSize(pane, size);
		},
		/** Puts every pane back to its default open state and size. */
		resetLayout: () => getInitialState(),
		/** Applies saved settings; panes missing from the saved data keep their current values. */
		hydrateLayout: (state, action: PayloadAction<Partial<LayoutState>>) => {
			for (const pane of Object.keys(action.payload) as PaneName[]) {
				const saved = action.payload[pane];
				if (!saved) continue;
				state[pane] = {
					open: saved.open,
					size: clampSize(pane, saved.size)
				};
			}
		}
	}
});

export const {
	togglePane,
	setPaneOpen,
	setPaneSize,
	resetLayout,
	hydrateLayout
} = layoutSlice.actions;
