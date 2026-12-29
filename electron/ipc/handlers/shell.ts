import { shellContract } from '@/shared/contracts';
import { shellService } from '@/electron/services';

import { ipcRegistry } from '../registry';

export function registerShellHandlers() {
	ipcRegistry.registerAll(shellContract, {
		openExternal: shellService.openExternal
	});
}
