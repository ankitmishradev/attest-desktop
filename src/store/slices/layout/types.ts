/** The panes that can be shown around the main area. */
export type PaneName = 'left' | 'right' | 'bottom';

/** Whether one pane is shown, and how large it is. */
export interface PaneState {
	open: boolean;
	/** Width in px for the left and right panes, height in px for the bottom pane. */
	size: number;
}

/** State of the layout slice: `{ left: { open, size }, right: {...}, bottom: {...} }`. */
export type LayoutState = Record<PaneName, PaneState>;
