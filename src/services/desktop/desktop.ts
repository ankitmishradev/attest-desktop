import { createDesktopClient } from './createDesktopClient';

/**
 * The app's way to talk to the main process. Methods resolve with data and
 * throw `DesktopError` on failure. In React, prefer `useDesktopQuery`,
 * `useDesktopMutation` and `useDesktopEvent`.
 *
 * @example
 * const info = await desktop.app.getInfo();
 */
export const desktop = createDesktopClient();
