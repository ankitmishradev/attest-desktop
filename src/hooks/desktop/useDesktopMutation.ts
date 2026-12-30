import { useMutation, type UseMutationOptions } from '@tanstack/react-query';

import {
	type FeatureName,
	type InvokeName,
	type InvokeArgs,
	type InvokeData,
	type DesktopError,
	callDesktop
} from '@/src/services/desktop';

/** The value passed to `mutate`: the request, or nothing for methods without one. */
type Variables<F extends FeatureName, M extends InvokeName<F>> =
	InvokeArgs<F, M> extends [infer Request] ? Request : void;

/**
 * Runs an action in the main process, e.g. opening a link, and tracks its progress and errors.
 *
 * @example
 * const openLink = useDesktopMutation('shell', 'openExternal');
 * openLink.mutate({ url: 'https://example.com' });
 */
export const useDesktopMutation = <
	F extends FeatureName,
	M extends InvokeName<F>
>(
	feature: F,
	method: M,
	options?: Omit<
		UseMutationOptions<InvokeData<F, M>, DesktopError, Variables<F, M>>,
		'mutationFn'
	>
) =>
	useMutation<InvokeData<F, M>, DesktopError, Variables<F, M>>({
		...options,
		mutationFn: (variables) =>
			callDesktop(
				feature,
				method,
				...((variables === undefined ? [] : [variables]) as InvokeArgs<
					F,
					M
				>)
			)
	});
