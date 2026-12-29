import path from 'node:path';
import { net, protocol } from 'electron';
import { pathToFileURL } from 'node:url';

import { config } from '@/electron/config';

/**
 * Content-Security-Policy sent with every file served over the app protocol.
 * Restricts scripts, styles, images, fonts and network calls to the app itself,
 * and disables plugins, `<base>` changes, form submission and framing.
 * Inline styles are blocked, so styling must live in CSS files.
 */
const CSP = [
	"default-src 'self'",
	"script-src 'self'",
	"style-src 'self'",
	"img-src 'self' data:",
	"font-src 'self' data:",
	"connect-src 'self'",
	"object-src 'none'",
	"base-uri 'none'",
	"form-action 'none'",
	"frame-ancestors 'none'"
].join('; ');

/**
 * Registers `config.protocol.scheme` as a privileged (standard, secure, fetch-capable) scheme.
 * Must be called before the Electron `ready` event.
 */
export function registerAppScheme() {
	protocol.registerSchemesAsPrivileged([
		{
			scheme: config.protocol.scheme,
			privileges: {
				standard: true,
				secure: true,
				supportFetchAPI: true
			}
		}
	]);
}

/**
 * Serves the built renderer files over `${config.protocol.scheme}://${config.protocol.host}/` with a CSP header.
 * Must be called after the `ready` event. Takes no arguments.
 * The registered handler receives a `Request` and resolves to a `Response`:
 * the file (200), 403 for a foreign host or path traversal, or 404 if unreadable.
 */
export function serveAppProtocol() {
	protocol.handle(config.protocol.scheme, async (request) => {
		const url = new URL(request.url);
		if (url.host !== config.protocol.host)
			return new Response('Forbidden', { status: 403 });

		let requested: string;
		try {
			requested = decodeURIComponent(url.pathname);
		} catch {
			return new Response('Bad Request', { status: 400 });
		}

		const filePath = path.join(
			config.paths.renderer,
			requested === '/' ? 'index.html' : requested
		);

		const relative = path.relative(config.paths.renderer, filePath);
		if (relative.startsWith('..') || path.isAbsolute(relative))
			return new Response('Forbidden', { status: 403 });

		try {
			const file = await net.fetch(pathToFileURL(filePath).toString());
			const headers = new Headers(file.headers);
			headers.set('Content-Security-Policy', CSP);
			headers.set('X-Content-Type-Options', 'nosniff');
			headers.set('Referrer-Policy', 'no-referrer');
			headers.set('X-Frame-Options', 'DENY');
			headers.set('Cross-Origin-Opener-Policy', 'same-origin');
			headers.set('Cross-Origin-Resource-Policy', 'same-origin');
			return new Response(file.body, { status: file.status, headers });
		} catch {
			return new Response('Not found', { status: 404 });
		}
	});
}
