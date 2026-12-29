import type { BrowserWindow } from 'electron';

import { sendEvent } from '@/electron/ipc/transport/sendEvent';
import { windowContract } from '@/shared/contracts';

/**
 * Pushes `window:stateChanged` events (maximized/focused) to the renderer whenever the window is maximized, unmaximized, focused or blurred.
 * @param win - The window to observe.
 */
export function bindWindowState(win: BrowserWindow) {
	const send = () =>
		sendEvent(win, windowContract, 'stateChanged', {
			isMaximized: win.isMaximized(),
			isFocused: win.isFocused()
		});

	win.on('maximize', send);
	win.on('unmaximize', send);
	win.on('focus', send);
	win.on('blur', send);
}
