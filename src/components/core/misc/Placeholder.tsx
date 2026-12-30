import type { PlaceholderProps } from './types';

/**
 * Chooses what to render for the loading, error and normal states of a section.
 * Loading wins over error. If the matching `loadingChildren` or `errorChildren`
 * is not given, the normal `children` are shown instead.
 *
 * @example
 * <Placeholder
 *   isLoading={query.isPending}
 *   isError={query.isError}
 *   loadingChildren={<Skeleton width={200} />}
 *   errorChildren={<Paragraph body="Could not load." />}
 * >
 *   <Details data={query.data} />
 * </Placeholder>
 */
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
