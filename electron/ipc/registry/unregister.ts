import { ipcMain } from 'electron';

import { removeChannel } from './channels';

/**
 * Removes a tracked IPC handler.
 * @param channel - IPC channel name.
 */
export function unregister(channel: string) {
	if (!removeChannel(channel)) return;
	ipcMain.removeHandler(channel);
}
