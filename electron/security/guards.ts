import type { IpcMainInvokeEvent } from 'electron';

import { config } from '@/electron/config';

/**
 * Checks whether a URL is safe to open in the user's external browser.
 * It must be a credential-free `https:` URL whose host is on the configured allowlist.
 * An empty allowlist blocks every URL.
 * @param rawUrl - URL string to check.
 * @returns `true` only when the URL passes the policy, otherwise `false`.
 */
export function isSafeExternalUrl(rawUrl: string) {
	const { allowedHosts, allowSubdomains } = config.externalUrls;

	try {
		const url = new URL(rawUrl);
		if (url.protocol !== 'https:' || url.username || url.password) {
			return false;
		}

		const hostname = url.hostname.toLowerCase();
		return allowedHosts.some(
			(host) =>
				hostname === host ||
				(allowSubdomains && hostname.endsWith(`.${host}`))
		);
	} catch {
		return false;
	}
}

/**
 * Cancels a navigation event when the target URL is not the app's own origin.
 * @param event - Navigation event exposing `preventDefault`.
 * @param url - Destination URL of the navigation.
 */
export function blockForeign(
	event: { preventDefault: () => void },
	url: string
) {
	if (!isAppUrl(url)) event.preventDefault();
}

/**
 * Checks whether a URL belongs to the app's own origin (dev server in development, `app://local` in production).
 * @param rawUrl - URL string to check.
 * @returns `true` if the URL is valid and same-origin, otherwise `false`.
 */
export function isAppUrl(rawUrl: string) {
	let url: URL;
	try {
		url = new URL(rawUrl);
	} catch {
		return false;
	}

	if (config.devServerUrl) {
		return url.origin === new URL(config.devServerUrl).origin;
	}

	return (
		url.protocol === `${config.protocol.scheme}:` &&
		url.host === config.protocol.host
	);
}

/**
 * Checks that an IPC call comes from the main frame of a page served from the app origin.
 * @param event - The invoke event received by `ipcMain`.
 */
export function isTrustedSender(event: IpcMainInvokeEvent) {
	return (
		!!event.senderFrame &&
		event.senderFrame === event.sender.mainFrame &&
		isAppUrl(event.senderFrame.url)
	);
}
