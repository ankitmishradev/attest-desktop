import { Box } from '@mui/material';

import { ResizeHandle } from '@/src/components/misc';
import { AppConfig } from '@/src/config';
import { useResizablePane } from '@/src/hooks';

import { Pane } from './Pane';
import type { AppShellProps } from './types';

const { pane } = AppConfig.measurements;

/** Page layout with resizable left and right panes around a main area with a resizable bottom pane. */
export const AppShell = ({ left, right, bottom, children }: AppShellProps) => {
	const leftPane = useResizablePane({ ...pane.left, axis: 'x' });
	const rightPane = useResizablePane({
		...pane.right,
		axis: 'x',
		invert: true
	});
	const bottomPane = useResizablePane({
		...pane.bottom,
		axis: 'y',
		invert: true
	});

	return (
		<Box
			sx={{
				display: 'flex',
				height: '100vh',
				overflow: 'hidden',
				bgcolor: 'background.default',
				color: 'text.primary'
			}}
		>
			<Pane title="Explorer" width={leftPane.size}>
				{left}
			</Pane>

			<ResizeHandle orientation="vertical" {...leftPane.handleProps} />

			<Box
				sx={{
					display: 'flex',
					flexDirection: 'column',
					flex: 1,
					minWidth: 0
				}}
			>
				<Box
					component="main"
					sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}
				>
					{children}
				</Box>

				<ResizeHandle
					orientation="horizontal"
					{...bottomPane.handleProps}
				/>

				<Pane title="Panel" height={bottomPane.size}>
					{bottom}
				</Pane>
			</Box>

			<ResizeHandle orientation="vertical" {...rightPane.handleProps} />

			<Pane title="Details" width={rightPane.size}>
				{right}
			</Pane>
		</Box>
	);
};
