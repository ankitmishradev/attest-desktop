import { BaseError, errorCode, type BaseErrorOptions } from '@/shared/errors';

/** An unexpected failure. Its message is logged but never sent to the renderer. */
export class InternalError extends BaseError {
	constructor(message: string, options?: BaseErrorOptions) {
		super(errorCode.INTERNAL, message, options);
	}
}
