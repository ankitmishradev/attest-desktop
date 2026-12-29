import { app } from 'electron';

import type { AppInfo } from '@/shared/contracts';

/**
 * Reads static information about the running application.
 * @returns Name, version, platform, Electron version and packaging state.
 */
export function getInfo(): AppInfo {
	return {
		name: app.getName(),
		version: app.getVersion(),
		platform: process.platform,
		electron: process.versions.electron,
		isPackaged: app.isPackaged
	};
}
