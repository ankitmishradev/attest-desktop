import type { PlaceholderProps } from './types';

export const Placeholder = ({
	isLoading,
	isError,
	loadingChildren,
	errorChildren,
	children
}: PlaceholderProps) => {
	if (isLoading && loadingChildren) return loadingChildren;
	if (isError && errorChildren) return errorChildren;
	return children;
};
