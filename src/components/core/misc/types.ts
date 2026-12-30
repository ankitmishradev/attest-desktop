import type { PointerEvent, ReactNode } from 'react';
import type { SkeletonProps as MuiSkeletonProps } from '@mui/material';

/** Props for `Placeholder`. */
export interface PlaceholderProps {
	isLoading?: boolean;
	isError?: boolean;
	/** Shown while `isLoading` is true. Nothing is shown if omitted. */
	loadingChildren?: ReactNode;
	/** Shown when `isError` is true and not loading. Nothing is shown if omitted. */
	errorChildren?: ReactNode;
	/** Shown when neither loading nor failed. */
	children: ReactNode;
}

/** Props for `Skeleton`: all MUI skeleton props plus the shared-animation options. */
export interface SkeletonProps extends MuiSkeletonProps {
	/** Animate in step with all other skeletons. Default true. */
	sync?: boolean;
	/** Length of one animation cycle in milliseconds. Default 1400. */
	syncDuration?: number;
}

/** Props for `ResizeHandle`. The handlers come from the caller, e.g. `useResizablePane`. */
export type ResizeHandleProps = {
	/** Direction of the divider line: `vertical` splits left from right. */
	orientation: 'vertical' | 'horizontal';
	onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
	onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
	onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
	onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
};
