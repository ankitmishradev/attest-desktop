import type { ReactNode } from 'react';

export interface AppShellProps {
	/** Left pane content. */
	left?: ReactNode;
	/** Right pane content. */
	right?: ReactNode;
	/** Bottom pane content. */
	bottom?: ReactNode;
	/** Main (editor) area content. */
	children?: ReactNode;
}

export interface PaneProps {
	title?: string;
	/** Fixed width in px. Leave unset to size with the layout. */
	width?: number;
	/** Fixed height in px. Leave unset to size with the layout. */
	height?: number;
	children?: ReactNode;
}
