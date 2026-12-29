import { BaseError, type BaseErrorOptions } from './BaseError';
import { errorCode } from './codes';

/** A contract definition is invalid, for example two contracts claim the same channel. */
export class ContractError extends BaseError {
	constructor(message: string, options?: BaseErrorOptions) {
		super(errorCode.INTERNAL, message, options);
	}
}
