import { BaseError, errorCode, type BaseErrorOptions } from '@/shared/errors';

/** The caller exceeded the request limit for a channel. */
export class RateLimitError extends BaseError {
	constructor(message: string, options?: BaseErrorOptions) {
		super(errorCode.RATE_LIMITED, message, { ...options, expose: true });
	}
}
