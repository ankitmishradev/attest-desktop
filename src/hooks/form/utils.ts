import type {
	FieldConfig,
	FieldKey,
	FieldRecord,
	FormValues,
	UseFormOptions,
	ValidationContext,
	ValidationResult
} from './types';

export const createFieldsFromOptions = <TValues extends FormValues>(
	options: UseFormOptions<TValues>
): FieldConfig<TValues>[] => {
	return options.fields;
};

export const coerceInputValue = <
	TValues extends FormValues,
	TKey extends FieldKey<TValues>
>(
	field: FieldConfig<TValues, TKey>,
	rawValue: string
): TValues[TKey] => {
	if (field.type !== 'number') {
		return rawValue as TValues[TKey];
	}

	if (rawValue.trim() === '') {
		return '' as TValues[TKey];
	}

	return Number(rawValue) as TValues[TKey];
};

export const validateField = async <
	TValues extends FormValues,
	TKey extends FieldKey<TValues>
>(
	field: FieldConfig<TValues, TKey>,
	value: TValues[TKey],
	values: TValues
): Promise<ValidationResult> => {
	const validations = field.validations ?? [];

	const context: ValidationContext<TValues[TKey], TValues, TKey> = {
		key: field.key,
		value,
		values
	};

	for (const validator of validations) {
		const result = await validator.validate(context);

		if (!result.valid) {
			return result;
		}
	}

	return {
		valid: true
	};
};

export const validateForm = async <TValues extends FormValues>(
	fields: FieldConfig<TValues>[],
	values: TValues
) => {
	const errors = createInitialErrors(fields);

	let isValid = true;

	for (const field of fields) {
		const result = await validateField(field, values[field.key], values);

		if (!result.valid) {
			isValid = false;
			errors[field.key] = result.error ?? 'Invalid value.';
		}
	}

	return {
		isValid,
		errors
	};
};

export const createInitialValues = <TValues extends FormValues>(
	fields: FieldConfig<TValues>[]
): TValues => {
	return Object.fromEntries(
		fields.map((field) => [field.key, field.initialValue])
	) as TValues;
};

export const createInitialErrors = <TValues extends FormValues>(
	fields: FieldConfig<TValues>[]
): FieldRecord<TValues, string> => {
	return Object.fromEntries(
		fields.map((field) => [field.key, ''])
	) as FieldRecord<TValues, string>;
};

export const createInitialBooleans = <TValues extends FormValues>(
	fields: FieldConfig<TValues>[]
): FieldRecord<TValues, boolean> => {
	return Object.fromEntries(
		fields.map((field) => [field.key, false])
	) as FieldRecord<TValues, boolean>;
};

export const getFieldConfig = <
	TValues extends FormValues,
	TKey extends FieldKey<TValues>
>(
	fields: FieldConfig<TValues>[],
	key: TKey
) => {
	const field = fields.find((field) => field.key === key);

	if (!field) {
		throw new Error(`Unknown field '${key}'.`);
	}

	return field as FieldConfig<TValues, TKey>;
};
