import type { BrowserWindow } from 'electron';

import {
	getChannelName,
	type EventPayload,
	type FeatureContract
} from '@/shared/contracts';
import { ipcLogger } from '@/electron/utils';

/**
 * Pushes a typed contract event from the main process to a window.
 *
 * @param win - Target window.
 * @param contract - The feature contract that declares the event.
 * @param name - Event name declared in the contract.
 * @param payload - Event data, typed from the contract.
 */
export function sendEvent<
	C extends FeatureContract,
	K extends keyof C['events'] & string
>(
	win: BrowserWindow,
	contract: C,
	name: K,
	payload: EventPayload<C['events'][K]>
): boolean {
	if (win.isDestroyed()) return false;

	const channel = getChannelName(contract.name, name);
	const eventDef = contract.events[name];
	if (!eventDef) return false;

	const result = eventDef.payload.safeParse(payload);

	if (!result.success) {
		ipcLogger.error('Event payload validation failed', {
			meta: {
				channel,
				paths: result.error.issues.map((i) => i.path.join('.'))
			}
		});
		return false;
	}

	win.webContents.send(channel, result.data);
	return true;
}
