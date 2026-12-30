import type { IpcResult } from '@/shared/contracts';

import { DesktopError } from './DesktopError';

/**
 * Runs a desktop call and returns `{ ok, data }` or `{ ok: false, error }`
 * instead of throwing; useful when a failure is an expected outcome.
 *
 * @example
 * const result = await attempt(() => desktop.shell.openExternal({ url }));
 * if (!result.ok) showMessage(result.error.message);
 */
export const attempt = async <T>(
	call: () => Promise<T>
): Promise<IpcResult<T>> => {
	try {
		return { ok: true, data: await call() };
	} catch (error) {
		if (error instanceof DesktopError) {
			return {
				ok: false,
				error: { code: error.code, message: error.message }
			};
		}
		throw error;
	}
};
