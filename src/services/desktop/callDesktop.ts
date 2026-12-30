import { desktop } from './desktop';
import type { FeatureName, InvokeArgs, InvokeData, InvokeName } from './types';

/**
 * Calls a method by its names, for code that picks the feature or method at
 * runtime (the React hooks use it). Prefer `desktop.feature.method()` otherwise.
 *
 * @example
 * const info = await callDesktop('app', 'getInfo');
 */
export const callDesktop = <F extends FeatureName, M extends InvokeName<F>>(
	feature: F,
	method: M,
	...args: InvokeArgs<F, M>
): Promise<InvokeData<F, M>> =>
	(
		desktop[feature] as unknown as Record<
			string,
			(...a: unknown[]) => Promise<InvokeData<F, M>>
		>
	)[method](...args);
