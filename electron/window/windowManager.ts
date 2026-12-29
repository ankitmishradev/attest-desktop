import type { BrowserWindow } from 'electron';

let window: BrowserWindow | null = null;

/**
 * Returns the current main window, or null if none exists.
 * @returns The current main window, or null if none exists.
 */
export function getWindow() {
	return window;
}

/**
 * Sets the current main window.
 * @param win The window to set as the main window.
 */
export function setWindow(win: BrowserWindow) {
	window = win;
}

/**
 * Clears the current main window.
 */
export function clearWindow() {
	window = null;
}
