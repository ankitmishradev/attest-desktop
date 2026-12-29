import { session, shell, type WebContents } from 'electron';

import { blockForeign, isAppUrl, isSafeExternalUrl } from './guards';

/**
 * Restricts a window's contents to the app origin:
 * denies new windows (opening https links externally), blocks foreign navigations/redirects and webviews.
 *
 * @param contents - The `WebContents` to protect.
 * @returns Nothing; listeners are registered as a side effect.
 */
export function applyNavigationPolicy(contents: WebContents) {
	contents.setWindowOpenHandler(({ url }) => {
		if (isSafeExternalUrl(url)) void shell.openExternal(url);
		return { action: 'deny' };
	});

	contents.on('will-navigate', blockForeign);
	contents.on('will-redirect', blockForeign);
	contents.on('will-frame-navigate', (details) => {
		if (!isAppUrl(details.url)) details.preventDefault();
	});

	contents.on('will-attach-webview', (event) => event.preventDefault());
}

/**
 * Denies every permission request and check (camera, notifications, etc.) on the default session.
 * Takes no arguments.
 *
 * @returns Nothing; handlers are registered as a side effect.
 */
export function applySessionPolicy() {
	const ses = session.defaultSession;

	ses.setPermissionRequestHandler((_contents, _permission, callback) =>
		callback(false)
	);

	ses.setPermissionCheckHandler(() => false);
	ses.setDevicePermissionHandler(() => false);
}
