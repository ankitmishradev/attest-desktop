import { contextBridge } from 'electron';

import { contracts, type DesktopApi } from '@/shared/contracts';
import { createBridge } from '@/electron/bridge';

const api = Object.fromEntries(
	Object.entries(contracts).map(([name, contract]) => [
		name,
		createBridge(contract)
	])
) as DesktopApi;

contextBridge.exposeInMainWorld('api', api);
