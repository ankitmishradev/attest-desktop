import { systemContract } from '@/shared/contracts';
import { systemService } from '@/electron/services';

import { ipcRegistry } from '../registry';

export function registerSystemHandlers() {
	ipcRegistry.registerAll(systemContract, {
		getPlatform: systemService.getPlatform
	});
}
