import { appContract } from './app';
import { shellContract } from './shell';
import { windowContract } from './window';
import { systemContract } from './system';
import { assertUniqueChannels } from './core';

/** Registry of every feature. Adding a feature = adding one line here. */
export const contracts = {
	app: appContract,
	shell: shellContract,
	system: systemContract,
	window: windowContract
} as const;

assertUniqueChannels(contracts);
