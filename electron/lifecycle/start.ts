import { app, BrowserWindow } from 'electron';

import { enableFileLogging } from '@/shared/logger';
import { registerIpcHandlers } from '@/electron/ipc';
import { createWindow, focusWindow } from '@/electron/window';
import {
	applySessionPolicy,
	applyNavigationPolicy,
	registerAppScheme,
	serveAppProtocol
} from '@/electron/security';

/**
 * Boots the app: enforces a single instance, registers the scheme and lifecycle events,
 * then on ready applies policies, serves the protocol, registers IPC handlers and opens the window.
 */
export function startApp() {
	if (!app.requestSingleInstanceLock()) {
		app.quit();
		return;
	}

	enableFileLogging(app.getPath('logs'));
	registerAppScheme();

	app.on('web-contents-created', (_event, contents) => {
		applyNavigationPolicy(contents);
	});

	app.on('second-instance', focusWindow);

	app.on('window-all-closed', () => {
		if (process.platform !== 'darwin') app.quit();
	});

	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});

	void app.whenReady().then(() => {
		applySessionPolicy();
		serveAppProtocol();
		registerIpcHandlers();
		createWindow();
	});
}
