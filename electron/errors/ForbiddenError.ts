import { BaseError, errorCode, type BaseErrorOptions } from '@/shared/errors';

/** The caller is not allowed to perform the operation. */
export class ForbiddenError extends BaseError {
	constructor(message: string, options?: BaseErrorOptions) {
		super(errorCode.NOT_ALLOWED, message, { ...options, expose: true });
	}
}
