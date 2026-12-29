import type { ErrorCode } from './codes';

/** Optional metadata attached to an application error. */
export interface BaseErrorOptions {
	/** Whether `message` is safe to show to the renderer. Defaults to `false`. */
	expose?: boolean;
	/** The underlying error that triggered this one. */
	cause?: unknown;
	/** Extra diagnostic data for logs. Never sent to the renderer. */
	context?: Record<string, unknown>;
}

/**
 * Root of every application error. It carries a stable `code` and an `expose`
 * flag so the error boundary can decide what may cross the IPC bridge.
 */
export class BaseError extends Error {
	readonly code: ErrorCode;
	readonly expose: boolean;
	readonly cause?: unknown;
	readonly context?: Record<string, unknown> | undefined;

	constructor(
		code: ErrorCode,
		message: string,
		options: BaseErrorOptions = {}
	) {
		super(message);
		this.name = new.target.name;
		this.code = code;
		this.expose = options.expose ?? false;
		this.cause = options.cause;
		this.context = options.context;
	}
}
