import { shell } from 'electron';

import { ValidationError } from '@/electron/errors';
import { isSafeExternalUrl } from '@/electron/security';

/**
 * Opens a URL in the user's default browser when it passes the external URL policy.
 * @param args - Object containing the URL to open.
 * @throws {ValidationError} If the policy rejects the URL.
 */
export async function openExternal(args: { url: string }) {
	const { url } = args;

	if (!isSafeExternalUrl(url)) {
		throw new ValidationError('External URL is not allowed');
	}

	await shell.openExternal(url);
}
