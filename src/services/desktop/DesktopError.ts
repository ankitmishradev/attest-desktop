import type { ErrorCode } from '@/shared/errors';

/**
 * The error thrown when a call to the main process fails.
 * `code` says what went wrong, so the UI can react without reading the message.
 *
 * @example
 * try {
 *   await desktop.shell.openExternal({ url });
 * } catch (error) {
 *   if (error instanceof DesktopError && error.code === 'NOT_ALLOWED') showBlockedNotice();
 * }
 */
export class DesktopError extends Error {
	readonly code: ErrorCode;
	readonly cause?: unknown;

	constructor(
		code: ErrorCode,
		message: string,
		options?: { cause?: unknown }
	) {
		super(message);
		this.name = 'DesktopError';
		this.code = code;
		this.cause = options?.cause;
	}
}
