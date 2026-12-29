import { randomUUID } from 'node:crypto';

import type { IpcError } from '@/shared/contracts';
import { BaseError, errorCode } from '@/shared/errors';

import { ipcLogger } from './loggers';

/**
 * Single error boundary for IPC. Converts any thrown value into a safe `IpcError`.
 * Exposed errors pass their message through; everything else becomes a generic
 * message with a correlation ID, and only the error name and ID are logged.
 *
 * @param error - The thrown value.
 * @param channel - IPC channel, used for logging.
 */
export function toIpcError(error: unknown, channel: string): IpcError {
	if (error instanceof BaseError && error.expose) {
		ipcLogger.warn('Request rejected', {
			meta: { channel, code: error.code }
		});
		return { code: error.code, message: error.message };
	}

	const errorId = randomUUID();
	ipcLogger.error('Request failed', {
		meta: { channel, errorId },
		err: error
	});
	return { code: errorCode.INTERNAL, message: `Internal error (${errorId})` };
}
