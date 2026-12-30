import type { FeatureName } from './types';

/**
 * Cache key of a desktop query. Use it to refresh or invalidate that data.
 *
 * @example
 * queryClient.invalidateQueries({ queryKey: desktopQueryKey('app', 'getInfo') });
 */
export const desktopQueryKey = (
	feature: FeatureName,
	method: string,
	args?: unknown
) => ['desktop', feature, method, args] as const;
