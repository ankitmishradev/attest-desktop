import { Box, Typography } from '@mui/material';

import type { PaneProps } from './types';

/** Themed box with an optional title that holds the content of the left, right or bottom pane. */
export const Pane = ({ title, width, height, children }: PaneProps) => (
	<Box
		component="section"
		aria-label={title}
		sx={{
			display: 'flex',
			flexDirection: 'column',
			flexShrink: width || height ? 0 : 1,
			width,
			height,
			minWidth: 0,
			minHeight: 0,
			overflow: 'hidden',
			bgcolor: 'background.paper'
		}}
	>
		{title && (
			<Typography
				variant="overline"
				sx={{
					px: 2,
					py: 0.75,
					color: 'text.secondary',
					lineHeight: 1.6
				}}
			>
				{title}
			</Typography>
		)}

		<Box sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>{children}</Box>
	</Box>
);
