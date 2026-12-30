import { contracts, getEventApiName } from '@/shared/contracts';
import { errorCode } from '@/shared/errors';
import type { FeatureContract, IpcResult } from '@/shared/contracts';

import { DesktopError } from './DesktopError';
import type { DesktopClient } from './types';

type RawApi = Record<
	string,
	Record<string, (...args: unknown[]) => unknown> | undefined
>;

/** Gives the preload bridge, or fails clearly when the app runs outside Electron (e.g. a plain browser tab). */
const getRawApi = (): RawApi => {
	const api = (window as { api?: unknown }).api as RawApi | undefined;
	if (!api) {
		throw new DesktopError(
			errorCode.INTERNAL,
			'The desktop bridge is not available. Run the app inside Electron.'
		);
	}
	return api;
};

/**
 * Builds the typed client from the shared contracts. Each call is checked
 * against the contract: failures become `DesktopError`, and responses and
 * event payloads that don't match their schema are rejected.
 *
 * @example
 * const info = await desktop.app.getInfo();
 * const off = desktop.window.onStateChanged((state) => console.log(state.isMaximized));
 */
export const createDesktopClient = (): DesktopClient => {
	const client: Record<string, Record<string, unknown>> = {};

	for (const [feature, contract] of Object.entries(
		contracts as Record<string, FeatureContract>
	)) {
		const methods: Record<string, unknown> = {};

		for (const [method, def] of Object.entries(contract.invoke)) {
			methods[method] = async (request?: unknown) => {
				const call = getRawApi()[feature]?.[method];
				if (!call) {
					throw new DesktopError(
						errorCode.INTERNAL,
						`"${feature}.${method}" is not exposed by the preload bridge.`
					);
				}

				let result: IpcResult<unknown>;
				try {
					result = (await call(request)) as IpcResult<unknown>;
				} catch (cause) {
					throw new DesktopError(
						errorCode.INTERNAL,
						`Call to "${feature}.${method}" failed.`,
						{ cause }
					);
				}

				if (!result.ok) {
					throw new DesktopError(
						result.error.code,
						result.error.message
					);
				}

				const parsed = def.response.safeParse(result.data);
				if (!parsed.success) {
					throw new DesktopError(
						errorCode.INTERNAL,
						`"${feature}.${method}" returned data that does not match its contract.`,
						{ cause: parsed.error }
					);
				}
				return parsed.data;
			};
		}

		for (const [event, def] of Object.entries(contract.events)) {
			const subscribeName = getEventApiName(event);
			methods[subscribeName] = (listener: (payload: unknown) => void) => {
				const subscribe = getRawApi()[feature]?.[subscribeName] as
					| ((listener: (payload: unknown) => void) => () => void)
					| undefined;
				if (!subscribe) {
					throw new DesktopError(
						errorCode.INTERNAL,
						`"${feature}.${subscribeName}" is not exposed by the preload bridge.`
					);
				}
				return subscribe((payload) => {
					const parsed = def.payload.safeParse(payload);
					if (parsed.success) listener(parsed.data);
				});
			};
		}

		client[feature] = methods;
	}

	return client as unknown as DesktopClient;
};
