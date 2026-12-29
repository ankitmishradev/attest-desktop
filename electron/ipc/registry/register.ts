import { ipcMain } from 'electron';

import { IpcRegistrationError } from '@/electron/errors';

import { hasChannel, addChannel } from './channels';

/**
 * Registers one IPC handler and tracks its channel.
 * @param channel - IPC channel name.
 * @param handler - Handler passed to `ipcMain.handle`.
 * @throws If the channel is already registered.
 */
export function register(
	channel: string,
	handler: Parameters<typeof ipcMain.handle>[1]
) {
	if (hasChannel(channel)) {
		throw new IpcRegistrationError(
			`IPC handler already registered for "${channel}"`,
			{ context: { channel } }
		);
	}

	ipcMain.handle(channel, handler);
	addChannel(channel);
}
