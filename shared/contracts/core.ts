import { z } from 'zod';

import { ContractError } from '@/shared/errors';

import type {
	FeatureContract,
	InvokeMap,
	EventMap,
	EventDef,
	InvokeDef
} from './types';

/** Builds the IPC channel name of a request method or an event.*/
export function getChannelName(feature: string, methodOrEvent: string) {
	const methodName = methodOrEvent.replace(
		/[A-Z]/g,
		(c) => `-${c.toLowerCase()}`
	);
	return `${feature}:${methodName}`;
}

/**Builds the renderer-side subscribe method name of an event.*/
export function getEventApiName(name: string) {
	return `on${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

/**
 * Ensures that a registry does not expose multiple definitions for one IPC channel.
 * @param contracts - Feature contracts to validate.
 * @throws If two invocation methods or events map to the same channel.
 */
export function assertUniqueChannels(
	contracts: Record<string, FeatureContract>
) {
	const channels = new Map<string, string>();

	for (const contract of Object.values(contracts)) {
		for (const kind of ['invoke', 'events'] as const) {
			for (const name of Object.keys(contract[kind])) {
				const channel = getChannelName(contract.name, name);
				const owner = `${contract.name}.${kind}.${name}`;
				const existing = channels.get(channel);

				if (existing) {
					throw new ContractError(
						`IPC channel collision for "${channel}": ${existing} and ${owner}`
					);
				}

				channels.set(channel, owner);
			}
		}
	}
}

/**
 * Declares a feature once; channels, types, validation and the preload bridge
 * are all derived from the result.
 * @param name - Feature name, used as the channel prefix.
 * @param spec - The feature's `invoke` methods and `events`, both optional.
 * @param version - Contract version used to coordinate compatible evolution.
 * @returns The feature contract.
 */
export function defineFeature<
	Name extends string,
	I extends InvokeMap = Record<never, InvokeDef<never, unknown>>,
	E extends EventMap = Record<never, EventDef<never>>
>(
	name: Name,
	spec: { invoke?: I; events?: E },
	version = 1
): FeatureContract<Name, I, E> {
	return {
		name,
		version,
		invoke: spec.invoke ?? ({} as I),
		events: spec.events ?? ({} as E)
	};
}

/**
 * Declares a renderer -> main request/response method.
 * @param schemas - Optional zod schemas; each defaults to `z.void()`.
 * @returns The definition, typed from the schemas' output types.
 */
export function declareInvoke<
	Req extends z.ZodType = z.ZodVoid,
	Res extends z.ZodType = z.ZodVoid
>(
	schemas: { request?: Req; response?: Res } = {}
): InvokeDef<z.output<Req>, z.output<Res>> {
	return {
		kind: 'invoke',
		request: schemas.request ?? z.void(),
		response: schemas.response ?? z.void()
	};
}

/**
 * Declares a main -> renderer push event.
 * @param payload - Zod schema of the event payload.
 * @returns The definition, typed from the schema's output type.
 */
export function declareEvent<Payload extends z.ZodType>(
	payload: Payload
): EventDef<z.output<Payload>> {
	return { kind: 'event', payload };
}
