import { Box } from '@mui/material';

import { config } from '@/src/config';

import type { ResizeHandleProps } from './types';

/**
 * Thin divider line between two panes that the user drags to resize them.
 * It only draws the line and reports pointer events; the caller decides how
 * the size changes (see `useResizablePane`).
 * `orientation` is the line's direction: `vertical` separates left and right panes.
 */
export const ResizeHandle = ({
	orientation,
	onPointerCancel,
	onPointerDown,
	onPointerMove,
	onPointerUp
}: ResizeHandleProps) => {
	const isVertical = orientation === 'vertical';

	return (
		<Box
			role="separator"
			aria-orientation={orientation}
			sx={{
				position: 'relative',
				flexShrink: 0,
				touchAction: 'none',
				width: isVertical
					? config.measurements.resizeHandleHitArea
					: undefined,
				height: isVertical
					? undefined
					: config.measurements.resizeHandleHitArea,
				cursor: isVertical ? 'col-resize' : 'row-resize',
				'&::after': {
					content: '""',
					position: 'absolute',
					inset: isVertical ? '0 2px' : '2px 0',
					bgcolor: 'divider',
					transition: 'background-color 120ms ease'
				},
				'&:hover::after, &:active::after': {
					bgcolor: 'primary.main'
				}
			}}
			onPointerCancel={onPointerCancel}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
		/>
	);
};
