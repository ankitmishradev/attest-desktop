import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

import {
	type FeatureName,
	type InvokeName,
	type InvokeArgs,
	type InvokeData,
	type DesktopError,
	callDesktop,
	desktopQueryKey
} from '@/src/services/desktop';

/** Base options for a desktop query, excluding the query key and query function.*/
type BaseOptions<F extends FeatureName, M extends InvokeName<F>> = Omit<
	UseQueryOptions<InvokeData<F, M>, DesktopError>,
	'queryKey' | 'queryFn'
>;

/** `args` is required exactly when the method takes a request. */
type QueryOptionsArgs<F extends FeatureName, M extends InvokeName<F>> =
	InvokeArgs<F, M> extends [infer Request]
		? [options: BaseOptions<F, M> & { args: Request }]
		: [options?: BaseOptions<F, M>];

/**
 * Reads data from the main process with caching, loading and error states.
 * Use it for reads; use `useDesktopMutation` for actions.
 *
 * @example
 * const { data: info, isPending } = useDesktopQuery('app', 'getInfo');
 */
export const useDesktopQuery = <F extends FeatureName, M extends InvokeName<F>>(
	feature: F,
	method: M,
	...[options]: QueryOptionsArgs<F, M>
) => {
	const { args, ...queryOptions } = (options ?? {}) as BaseOptions<F, M> & {
		args?: unknown;
	};

	return useQuery<InvokeData<F, M>, DesktopError>({
		...queryOptions,
		queryKey: desktopQueryKey(feature, method, args),
		queryFn: () =>
			callDesktop(
				feature,
				method,
				...((args === undefined ? [] : [args]) as InvokeArgs<F, M>)
			)
	});
};
