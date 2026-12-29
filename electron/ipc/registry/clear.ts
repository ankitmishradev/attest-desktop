import { ipcMain } from 'electron';
import { clearChannels, getChannels } from './channels';

/** Removes every tracked IPC handler. */
export function clear() {
	for (const channel of getChannels()) {
		ipcMain.removeHandler(channel);
	}

	clearChannels();
}
