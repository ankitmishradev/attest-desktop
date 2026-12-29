import {
	registerAppHandlers,
	registerShellHandlers,
	registerSystemHandlers
} from './handlers';
import { channelsSize, ipcRegistry } from './registry';

/**
 * Registers every app IPC handler once.
 */
export function registerIpcHandlers() {
	if (channelsSize() > 0) return;

	try {
		registerAppHandlers();
		registerShellHandlers();
		registerSystemHandlers();
	} catch (error) {
		ipcRegistry.clear();
		throw error;
	}
}

/**
 * Unregisters all app IPC handlers.
 */
export function unregisterIpcHandlers() {
	ipcRegistry.clear();
}
