import type { DesktopApi, IpcResult, contracts } from '@/shared/contracts';

type Contracts = typeof contracts;

/** A feature of the main process, e.g. `'app'` or `'shell'`. */
export type FeatureName = keyof Contracts;

/** A request method of a feature, e.g. `'getInfo'` for `'app'`. */
export type InvokeName<F extends FeatureName> = keyof Contracts[F]['invoke'] &
	string;

/** A push event of a feature, e.g. `'stateChanged'` for `'window'`. */
export type EventName<F extends FeatureName> = keyof Contracts[F]['events'] &
	string;

/** The raw `window.api` function behind one method. */
type RawMethod<
	F extends FeatureName,
	M extends InvokeName<F>
> = DesktopApi[F] extends infer Api
	? M extends keyof Api
		? Api[M]
		: never
	: never;

/** Arguments of a method: `[]` when it takes none, `[request]` otherwise. */
export type InvokeArgs<F extends FeatureName, M extends InvokeName<F>> =
	RawMethod<F, M> extends (...args: infer P) => unknown ? P : never;

/** What a method resolves with when it succeeds. */
export type InvokeData<F extends FeatureName, M extends InvokeName<F>> =
	RawMethod<F, M> extends (...args: never[]) => Promise<IpcResult<infer D>>
		? D
		: never;

/** Data an event delivers to its listener. */
export type EventData<
	F extends FeatureName,
	E extends EventName<F>
> = Contracts[F]['events'][E] extends { __types?: (payload: infer P) => void }
	? P
	: never;

/**
 * The renderer-side API: every method of `window.api` resolves with its data
 * and throws `DesktopError` on failure; events keep their `onX(listener)` form.
 */
export type DesktopClient = {
	[F in FeatureName]: {
		[M in InvokeName<F>]: (
			...args: InvokeArgs<F, M>
		) => Promise<InvokeData<F, M>>;
	} & {
		[E in EventName<F> as `on${Capitalize<E>}`]: (
			listener: (payload: EventData<F, E>) => void
		) => () => void;
	};
};
