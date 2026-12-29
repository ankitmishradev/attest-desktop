import { BrowserWindow } from 'electron';

import { config } from '@/electron/config';

import { clearWindow, setWindow } from './windowManager';
import { bindWindowState } from './bindWindowState';

/**
 * Creates the main secure browser window, wires state events and navigation policy, and loads app.
 */
export function createWindow() {
	const win = new BrowserWindow({
		width: config.window.width,
		height: config.window.height,
		minWidth: config.window.minWidth,
		minHeight: config.window.minHeight,
		show: false,
		autoHideMenuBar: true,
		webPreferences: {
			preload: config.paths.preload,
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: true,
			webSecurity: true
		}
	});

	setWindow(win);

	win.once('ready-to-show', () => win.show());
	win.on('closed', clearWindow);

	bindWindowState(win);

	if (config.devServerUrl) {
		void win.loadURL(config.devServerUrl);
	} else {
		void win.loadURL(`${config.protocol.origin}/index.html`);
	}
}
