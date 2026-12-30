import type { PlaceholderProps } from './types';

/**
 * Chooses what to render for the loading, error and normal states of a section.
 * Loading wins over error. Each state shows only its own content: with no
 * `loadingChildren` or `errorChildren` given, that state renders nothing
 * rather than showing `children` for data that is not ready or failed.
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
	if (isLoading) return loadingChildren ?? null;
	if (isError) return errorChildren ?? null;
	return children;
};
