import { toText } from '@/shared/utils';
import type { FormValues, ValidationContext, Validator } from './types';

const createValidator = <TValue, TValues extends FormValues = FormValues>(
	name: string,
	validate: (
		context: ValidationContext<TValue, TValues>
	) => boolean | string | Promise<boolean | string>
): Validator<TValue, TValues> => ({
	name,
	async validate(context) {
		const result = await validate(context);

		if (result === true) {
			return { valid: true };
		}

		if (result === false) {
			return {
				valid: false,
				error: 'Invalid value.'
			};
		}

		return typeof result === 'string'
			? { valid: false, error: result }
			: { valid: true };
	}
});

export const Validators = {
	required(message = 'This field is required.') {
		return createValidator('required', ({ value }) => {
			if (value === undefined || value === null) {
				return message;
			}

			if (typeof value === 'string' && !value.trim()) {
				return message;
			}

			if (Array.isArray(value) && value.length === 0) {
				return message;
			}

			return true;
		});
	},

	email(message = 'Please enter a valid email address.') {
		const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

		return createValidator('email', ({ value }) => {
			if (!value) {
				return true;
			}

			return regex.test(toText(value)) ? true : message;
		});
	},

	minLength(length: number, message?: string) {
		return createValidator('minLength', ({ value }) => {
			if (!value) {
				return true;
			}

			return toText(value).length >= length
				? true
				: (message ?? `Minimum ${length} characters required.`);
		});
	},

	maxLength(length: number, message?: string) {
		return createValidator('maxLength', ({ value }) => {
			if (!value) {
				return true;
			}

			return toText(value).length <= length
				? true
				: (message ?? `Maximum ${length} characters allowed.`);
		});
	},

	min(min: number, message?: string) {
		return createValidator('min', ({ value }) => {
			if (value === '' || value === undefined) {
				return true;
			}

			return Number(value) >= min
				? true
				: (message ?? `Minimum value is ${min}.`);
		});
	},

	max(max: number, message?: string) {
		return createValidator('max', ({ value }) => {
			if (value === '' || value === undefined) {
				return true;
			}

			return Number(value) <= max
				? true
				: (message ?? `Maximum value is ${max}.`);
		});
	},

	regex(regex: RegExp, message = 'Invalid format.') {
		return createValidator('regex', ({ value }) => {
			if (!value) {
				return true;
			}

			regex.lastIndex = 0;

			return regex.test(toText(value)) ? true : message;
		});
	},

	url(message = 'Please enter a valid URL.') {
		return createValidator('url', ({ value }) => {
			if (!value) {
				return true;
			}

			try {
				new URL(toText(value));
				return true;
			} catch {
				return message;
			}
		});
	},

	confirm(field: string, message = 'Values do not match.') {
		return createValidator('confirm', ({ value, values }) => {
			return value === values[field] ? true : message;
		});
	},

	passwordStrength({
		minLength = 10,
		maxLength = 50,
		requireUppercase = true,
		requireLowercase = true,
		requireNumber = true,
		requireSymbol = true,
		disallowWhitespace = true
	}: {
		minLength?: number;
		maxLength?: number;
		requireUppercase?: boolean;
		requireLowercase?: boolean;
		requireNumber?: boolean;
		requireSymbol?: boolean;
		disallowWhitespace?: boolean;
	} = {}) {
		return createValidator('passwordStrength', ({ value }) => {
			if (!value) {
				return true;
			}

			const input = toText(value);

			if (input.length < minLength) {
				return `Password must contain at least ${minLength} characters.`;
			}

			if (input.length > maxLength) {
				return `Password cannot exceed ${maxLength} characters.`;
			}

			if (requireUppercase && !/[A-Z]/.test(input)) {
				return 'Password must contain at least one uppercase letter.';
			}

			if (requireLowercase && !/[a-z]/.test(input)) {
				return 'Password must contain at least one lowercase letter.';
			}

			if (requireNumber && !/\d/.test(input)) {
				return 'Password must contain at least one number.';
			}

			if (requireSymbol && !/[^A-Za-z0-9]/.test(input)) {
				return 'Password must contain at least one symbol.';
			}

			if (disallowWhitespace && /\s/.test(input)) {
				return 'Password cannot contain whitespace.';
			}

			return true;
		});
	},

	custom<T>(
		callback: (
			context: ValidationContext<T>
		) => boolean | string | Promise<boolean | string>
	) {
		return createValidator('custom', callback);
	}
};
