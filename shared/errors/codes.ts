/**
 * Stable, machine-readable error codes shared by the main process and the renderer.
 */
export const errorCode = {
	/** The caller sent data that failed validation. */
	INVALID_ARGUMENT: 'INVALID_ARGUMENT',
	/** The caller is not permitted to perform the operation. */
	NOT_ALLOWED: 'NOT_ALLOWED',
	/** An unexpected failure; details are never sent to the renderer. */
	INTERNAL: 'INTERNAL',
	/** The caller sent too many requests in a short time. */
	RATE_LIMITED: 'RATE_LIMITED',
	/** The operation took longer than the allowed time. */
	TIMEOUT: 'TIMEOUT'
} as const;

/**
 * Stable, machine-readable error codes shared by the main process and the renderer.
 */
export type ErrorCode = (typeof errorCode)[keyof typeof errorCode];
