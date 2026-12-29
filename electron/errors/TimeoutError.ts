import { BaseError, errorCode, type BaseErrorOptions } from '@/shared/errors';

/** An operation did not finish within its allowed time. */
export class TimeoutError extends BaseError {
	constructor(message: string, options?: BaseErrorOptions) {
		super(errorCode.TIMEOUT, message, { ...options, expose: true });
	}
}
