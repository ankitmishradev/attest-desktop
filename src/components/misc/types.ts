import type { PointerEvent, ReactNode } from 'react';
import type { SkeletonProps as MuiSkeletonProps } from '@mui/material';

export interface SplitViewProps {
	orientation: 'vertical' | 'horizontal';
	items: [React.ReactNode, React.ReactNode];
	applyOn: 0 | 1;
	minSize: number;
	defaultSize: number;
	maxSize: number;
}

export interface PlaceholderProps {
	isLoading?: boolean;
	isError?: boolean;
	loadingChildren?: ReactNode;
	errorChildren?: ReactNode;
	children: ReactNode;
}

export interface SkeletonProps extends MuiSkeletonProps {
	sync?: boolean;
	syncDuration?: number;
}

export type ResizeHandleProps = {
	orientation: 'vertical' | 'horizontal';
	onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
	onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
	onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
	onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
};
