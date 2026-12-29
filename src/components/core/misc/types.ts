import type { ReactNode } from 'react';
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
