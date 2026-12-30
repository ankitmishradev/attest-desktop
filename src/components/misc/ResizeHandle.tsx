import { Box } from '@mui/material';

import { AppConfig } from '@/src/config';

import type { ResizeHandleProps } from './types';

/** Draggable divider line between two panes that resizes them. */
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
					? AppConfig.measurements.resizeHandleHitArea
					: undefined,
				height: isVertical
					? undefined
					: AppConfig.measurements.resizeHandleHitArea,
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
