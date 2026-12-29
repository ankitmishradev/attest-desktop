import { ipcRenderer } from 'electron';
import {
	getEventApiName,
	getChannelName,
	type ApiOf,
	type FeatureContract
} from '@/shared/contracts';

/** Builds the renderer-facing API for one feature straight from its contract. */
export function createBridge<C extends FeatureContract>(contract: C): ApiOf<C> {
	const api: Record<string, unknown> = {};

	for (const method of Object.keys(contract.invoke)) {
		const channel = getChannelName(contract.name, method);
		api[method] = (request?: unknown) =>
			ipcRenderer.invoke(channel, request);
	}

	for (const name of Object.keys(contract.events)) {
		const channel = getChannelName(contract.name, name);
		api[getEventApiName(name)] = (listener: (payload: unknown) => void) => {
			const handler = (
				_event: Electron.IpcRendererEvent,
				payload: unknown
			) => listener(payload);
			ipcRenderer.on(channel, handler);
			return () => {
				ipcRenderer.off(channel, handler);
			};
		};
	}

	return api as ApiOf<C>;
}
