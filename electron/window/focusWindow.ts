import { getWindow } from './windowManager';

/**
 * Restores (if minimized) and focuses the main window. Does nothing if no window exists.
 */
export function focusWindow() {
	const window = getWindow();

	if (!window) return;

	if (window.isMinimized()) window.restore();

	window.focus();
}
