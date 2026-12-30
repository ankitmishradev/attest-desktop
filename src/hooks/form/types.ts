import type { ChangeEvent, ReactNode } from 'react';

import type { IconProps } from '@/src/components/core';

export type FieldType =
	| 'text'
	| 'email'
	| 'password'
	| 'number'
	| 'textarea'
	| 'date'
	| 'tel'
	| 'url';

export interface ValidationResult {
	valid: boolean;
	error?: string;
}

export type FormValues = Record<string, unknown>;

export type FieldKey<TValues extends FormValues> = Extract<
	keyof TValues,
	string
>;

export type FieldRecord<TValues extends FormValues, TValue> = Record<
	FieldKey<TValues>,
	TValue
>;

export interface ValidationContext<
	TValue = unknown,
	TValues extends FormValues = FormValues,
	TKey extends FieldKey<TValues> = FieldKey<TValues>
> {
	key: TKey;
	value: TValue;
	values: TValues;
}

export interface Validator<
	TValue = unknown,
	TValues extends FormValues = FormValues,
	TKey extends FieldKey<TValues> = FieldKey<TValues>
> {
	name: string;
	validate(
		context: ValidationContext<TValue, TValues, TKey>
	): ValidationResult | Promise<ValidationResult>;
}

export interface FieldConfig<
	TValues extends FormValues = FormValues,
	TKey extends FieldKey<TValues> = FieldKey<TValues>
> {
	key: TKey;
	type: FieldType;
	label?: string;
	labelIcon?: IconProps['icon'];
	placeholder?: string;
	initialValue?: TValues[TKey];
	endIcon?: ReactNode;
	editable?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	validations?: Validator<TValues[TKey], TValues, TKey>[];
	transform?: (value: unknown, values: TValues) => TValues[TKey];
}

export interface FieldState<T = unknown> {
	value: T;
	error: string;
	touched: boolean;
	dirty: boolean;
}

export interface FieldProps<T = unknown> {
	value: T;
	error: string;
	onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
	onBlur: () => void;
}

export interface FieldBindings<T = unknown> extends FieldProps<T> {
	label?: string;
	type: FieldType;
	editable: boolean;
	disabled: boolean;
	readOnly: boolean;
	hasError: boolean;
	labelIcon?: IconProps['icon'];
	helperText?: string;
	setType: (type: FieldType) => void;
	inputProps: {
		label?: string;
		type: Exclude<FieldType, 'textarea'>;
		multiline: boolean;
		labelIcon?: IconProps['icon'];
		value: T;
		placeholder?: string;
		endIcon?: ReactNode;
		onChange: FieldProps<T>['onChange'];
		onBlur: FieldProps<T>['onBlur'];
		/** When false, `TextField` shows the value as plain text instead of an input. */
		editable: boolean;
		disabled: boolean;
		readOnly: boolean;
		error: boolean;
		helperText?: string;
	};
}

export interface UseFormArrayOptions<TValues extends FormValues = FormValues> {
	fields: FieldConfig<TValues>[];
	editable?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	validateOnChange?: boolean;
	validateOnBlur?: boolean;
	dependencies?: readonly unknown[];
}

export type UseFormOptions<TValues extends FormValues = FormValues> =
	UseFormArrayOptions<TValues>;

export interface UseFormReturn<TValues extends FormValues = FormValues> {
	/**
	 * Returns reactive bindings for a single form field.
	 *
	 * Use `inputProps` for direct spreading into input components.
	 */
	getField<K extends FieldKey<TValues>>(key: K): FieldBindings<TValues[K]>;

	/**
	 * Precomputed bindings map for all configured fields.
	 */
	fields: {
		[K in FieldKey<TValues>]: FieldBindings<TValues[K]>;
	};

	/**
	 * Validates every configured field and updates `errors`.
	 */
	validate(): Promise<boolean>;

	/**
	 * Validates a single field by key and updates its error state.
	 */
	validateField<K extends FieldKey<TValues>>(key: K): Promise<boolean>;

	/**
	 * Resets values, errors, dirty, and touched state to initial values.
	 */
	reset(): void;

	/**
	 * Sets one field value with strict key/value typing.
	 */
	setValue<K extends FieldKey<TValues>>(key: K, value: TValues[K]): void;

	/**
	 * Shallow merges partial values into current form state.
	 */
	setValues(values: Partial<TValues>): void;

	/**
	 * Manually sets the error for a single field.
	 */
	setError<K extends FieldKey<TValues>>(key: K, error: string): void;

	/**
	 * Current form values keyed by field name.
	 */
	values: TValues;

	/**
	 * Current validation errors keyed by field name.
	 */
	errors: FieldRecord<TValues, string>;

	/**
	 * Tracks whether each field has been focused and blurred.
	 */
	touched: FieldRecord<TValues, boolean>;

	/**
	 * Tracks whether each field value has changed from initial state.
	 */
	dirty: FieldRecord<TValues, boolean>;

	/**
	 * True when all current field errors are empty.
	 */
	isValid: boolean;

	/**
	 * True when at least one field is dirty.
	 */
	isDirty: boolean;

	/**
	 * True when at least one field has been touched.
	 */
	isTouched: boolean;

	/**
	 * Global editable state applied to all fields.
	 */
	editable: boolean;

	/**
	 * Global disabled state applied to all fields.
	 */
	disabled: boolean;

	/**
	 * Global read-only state applied to all fields.
	 */
	readOnly: boolean;

	/**
	 * Sets global editable state for all fields.
	 */
	setEditable(editable: boolean): void;

	/**
	 * Sets global disabled state for all fields.
	 */
	setDisabled(disabled: boolean): void;

	/**
	 * Sets global read-only state for all fields.
	 */
	setReadOnly(readOnly: boolean): void;
}
