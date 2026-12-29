import type z from 'zod';

import type { ErrorCode } from '@/shared/errors';

import type { contracts } from './registry';

/** Converts an invocation definition into the renderer-facing async function signature. */
type InvokeFn<D> =
	D extends InvokeDef<infer Req, infer Res>
		? [Req] extends [void]
			? () => Promise<IpcResult<Res>>
			: (request: Req) => Promise<IpcResult<Res>>
		: never;

/** Converts an event definition into a listener subscription function. */
type Subscribe<D> =
	D extends EventDef<infer P>
		? (listener: (payload: P) => void) => () => void
		: never;

/** What the renderer sees for one feature, e.g. `window.api.system`. */
export type ApiOf<C extends FeatureContract> = {
	[K in keyof C['invoke']]: InvokeFn<C['invoke'][K]>;
} & {
	[K in keyof C['events'] as `on${Capitalize<K & string>}`]: Subscribe<
		C['events'][K]
	>;
};

/** Converts an invocation definition into the main-process handler signature. */
type HandlerFn<D> =
	D extends InvokeDef<infer Req, infer Res>
		? (request: Req) => Res | Promise<Res>
		: never;

/** What the main process must implement for one feature. */
export type HandlersOf<C extends FeatureContract> = {
	[K in keyof C['invoke']]: HandlerFn<C['invoke'][K]>;
};

/** Payload type of an event definition. */
export type EventPayload<D> = D extends EventDef<infer P> ? P : never;

/** Describes a renderer-to-main request, including its runtime validation schemas. */
export interface InvokeDef<Req, Res> {
	readonly kind: 'invoke';
	readonly request: z.ZodType;
	readonly response: z.ZodType;
	readonly __types?: (request: Req) => Res;
}

/** Describes a main-to-renderer event, including its runtime payload schema. */
export interface EventDef<Payload> {
	readonly kind: 'event';
	readonly payload: z.ZodType;
	readonly __types?: (payload: Payload) => void;
}

/** Describes an error returned when an IPC operation cannot complete successfully. */
export type IpcError = {
	code: ErrorCode;
	message: string;
};

/** Wraps either successful IPC data or a structured error. */
export type IpcResult<T> =
	{ ok: true; data: T } | { ok: false; error: IpcError };

/** Maps invocation channel names to their invocation definitions. */
export type InvokeMap = Record<string, InvokeDef<never, unknown>>;

/** Maps event channel names to their event definitions. */
export type EventMap = Record<string, EventDef<never>>;

/** A feature's full declaration: its name, request methods and events. */
export interface FeatureContract<
	Name extends string = string,
	I extends InvokeMap = InvokeMap,
	E extends EventMap = EventMap
> {
	readonly name: Name;
	readonly version: number;
	readonly invoke: I;
	readonly events: E;
}

/** Shape of `window.api`, derived from the registry. */
export type DesktopApi = {
	[K in keyof typeof contracts]: ApiOf<(typeof contracts)[K]>;
};
