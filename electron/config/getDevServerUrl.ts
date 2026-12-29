import { app } from 'electron';

import { configLogger } from '../utils';

/**
 * Retrieves the development server URL from the environment variable VITE_DEV_SERVER_URL.
 * Returns undefined if the app is packaged, the URL is not a loopback HTTP URL, or if it has credentials.
 */
export function getDevServerUrl() {
	const rawUrl = process.env['VITE_DEV_SERVER_URL'];
	if (app.isPackaged || !rawUrl) return undefined;

	try {
		const url = new URL(rawUrl);

		const isNotHttp = url.protocol !== 'http:';
		const hasCredentials = url.username || url.password;
		const isLoopback =
			url.hostname === 'localhost' ||
			url.hostname === '127.0.0.1' ||
			url.hostname === '[::1]' ||
			url.hostname === '::1';

		if (isNotHttp || !isLoopback || hasCredentials) {
			configLogger.warn(
				'Ignoring VITE_DEV_SERVER_URL: expected a loopback HTTP URL'
			);
			return undefined;
		}

		return url.toString();
	} catch {
		configLogger.warn('Ignoring VITE_DEV_SERVER_URL: expected a valid URL');
		return undefined;
	}
}
