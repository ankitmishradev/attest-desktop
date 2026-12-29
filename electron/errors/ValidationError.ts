import type { z } from 'zod';

import { BaseError, errorCode, type BaseErrorOptions } from '@/shared/errors';

/** Input failed validation. Its message is safe to show to the renderer. */
export class ValidationError extends BaseError {
	constructor(message: string, options?: BaseErrorOptions) {
		super(errorCode.INVALID_ARGUMENT, message, {
			...options,
			expose: true
		});
	}

	/**
	 * Builds a `ValidationError` from a zod error, listing each failing path.
	 * @param error - The zod error to summarise.
	 */
	static fromZod(error: z.ZodError) {
		const message = error.issues
			.map((i) => `${i.path.join('.') || 'request'}: ${i.message}`)
			.join('; ');

		return new ValidationError(message, { cause: error });
	}
}
