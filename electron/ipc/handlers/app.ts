import { appContract } from '@/shared/contracts';
import { appService } from '@/electron/services';

import { ipcRegistry } from '../registry';

export function registerAppHandlers() {
	ipcRegistry.registerAll(appContract, { getInfo: appService.getInfo });
}
