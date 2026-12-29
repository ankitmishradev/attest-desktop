import path from 'node:path';
import { app } from 'electron';

import { getDevServerUrl } from './getDevServerUrl';

const root = app.getAppPath();

export const config = {
	devServerUrl: getDevServerUrl(),
	protocol: {
		scheme: 'app',
		host: 'local',
		origin: 'app://local'
	},
	window: {
		width: 1280,
		height: 800,
		minWidth: 960,
		minHeight: 600
	},
	ipc: {
		rateLimit: { maxRequests: 50, windowMs: 1000 },
		timeoutMs: 10_000
	},
	externalUrls: {
		/** Lowercase hostnames that may be opened in the external browser. Empty blocks all. */
		allowedHosts: [] as readonly string[],
		/** Whether subdomains of each allowed host are also permitted. */
		allowSubdomains: true
	},
	paths: {
		renderer: path.join(root, 'dist', 'client'),
		preload: path.join(root, 'dist', 'electron', 'preload.cjs')
	}
} as const;
