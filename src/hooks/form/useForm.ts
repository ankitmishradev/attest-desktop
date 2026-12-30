import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type {
	FieldBindings,
	FieldType,
	FieldKey,
	FormValues,
	UseFormOptions,
	UseFormReturn
} from './types';

import {
	coerceInputValue,
	createFieldsFromOptions,
	createInitialBooleans,
	createInitialErrors,
	createInitialValues,
	getFieldConfig,
	validateField
} from './utils';

export const useForm = <TValues extends FormValues>(
	options: UseFormOptions<TValues>
): UseFormReturn<TValues> => {
	const {
		validateOnBlur = true,
		validateOnChange = false,
		editable: initialEditable = true,
		disabled: initialDisabled = false,
		readOnly: initialReadOnly = false,
		dependencies = []
	} = options;

	const fields = useMemo(() => createFieldsFromOptions(options), [options]);

	const getInitialValues = useCallback(
		() => createInitialValues(fields),
		[fields]
	);

	const [values, setValues] = useState<TValues>(() => getInitialValues());

	const [errors, setErrors] = useState<Record<FieldKey<TValues>, string>>(
		() => createInitialErrors(fields)
	);

	const [dirty, setDirty] = useState<Record<FieldKey<TValues>, boolean>>(() =>
		createInitialBooleans(fields)
	);

	const [touched, setTouched] = useState<Record<FieldKey<TValues>, boolean>>(
		() => createInitialBooleans(fields)
	);

	const [showValidationErrors, setShowValidationErrors] = useState(false);
	const [editable, setEditable] = useState(initialEditable);
	const [disabled, setDisabled] = useState(initialDisabled);
	const [readOnly, setReadOnly] = useState(initialReadOnly);
	const [types, setTypes] = useState<Record<FieldKey<TValues>, FieldType>>(
		() =>
			Object.fromEntries(
				fields.map((field) => [field.key, field.type])
			) as Record<FieldKey<TValues>, FieldType>
	);

	const previousDependencies = useRef<readonly unknown[] | null>(null);
	const validationIds = useRef<Partial<Record<string, number>>>({});

	useEffect(() => {
		const previous = previousDependencies.current;

		const dependenciesChanged =
			previous === null ||
			previous.length !== dependencies.length ||
			dependencies.some(
				(dependency, index) => dependency !== previous[index]
			);

		previousDependencies.current = dependencies;

		if (!dependenciesChanged) {
			return;
		}

		validationIds.current = {};
		setValues(getInitialValues());

		setErrors(createInitialErrors(fields));

		setDirty(createInitialBooleans(fields));

		setTouched(createInitialBooleans(fields));

		setTypes(
			Object.fromEntries(
				fields.map((field) => [field.key, field.type])
			) as Record<FieldKey<TValues>, FieldType>
		);

		setShowValidationErrors(false);
	}, [dependencies, fields, getInitialValues]);

	useEffect(() => {
		requestAnimationFrame(() => setEditable(initialEditable));
	}, [initialEditable]);

	useEffect(() => {
		requestAnimationFrame(() => setDisabled(initialDisabled));
	}, [initialDisabled]);

	useEffect(() => {
		requestAnimationFrame(() => setReadOnly(initialReadOnly));
	}, [initialReadOnly]);

	const runFieldValidation = useCallback(
		async <K extends FieldKey<TValues>>(
			key: K,
			nextValues: TValues = values,
			markTouched = false
		) => {
			const field = getFieldConfig(fields, key);

			const validationId = (validationIds.current[key] =
				(validationIds.current[key] ?? 0) + 1);

			const result = await validateField(
				field,
				nextValues[key],
				nextValues
			);

			if (validationIds.current[key] !== validationId) {
				return result.valid;
			}

			setErrors((prev) => ({
				...prev,
				[key]: result.valid ? '' : (result.error ?? 'Invalid value.')
			}));

			if (markTouched) {
				setTouched((prev) => ({
					...prev,
					[key]: true
				}));
			}

			return result.valid;
		},
		[fields, values]
	);

	const validateSingleField = useCallback(
		async <K extends FieldKey<TValues>>(key: K) => {
			return runFieldValidation(key, values, true);
		},
		[runFieldValidation, values]
	);

	const setFieldType = useCallback(
		<K extends FieldKey<TValues>>(key: K, type: FieldType) => {
			setTypes((prev) => ({
				...prev,
				[key]: type
			}));
		},
		[]
	);

	const getField = useCallback(
		<K extends FieldKey<TValues>>(key: K): FieldBindings<TValues[K]> => {
			const field = getFieldConfig(fields, key);

			const fieldError = errors[key];

			const hasError =
				Boolean(fieldError) &&
				(dirty[key] || touched[key] || showValidationErrors);

			const helperText = hasError ? fieldError : undefined;
			const fieldType = types[key] ?? field.type;
			const fieldEditable = field.editable === false ? false : editable;
			const fieldDisabled = field.disabled === true ? true : disabled;
			const fieldReadOnly = field.readOnly === true ? true : readOnly;
			const inputDisabled = !fieldEditable || fieldDisabled;
			const inputReadOnly = !fieldEditable || fieldReadOnly;

			const onChange: FieldBindings<TValues[K]>['onChange'] = (e) => {
				setValues((prev) => {
					let value = coerceInputValue(
						{ ...field, type: fieldType },
						e.target.value
					);

					if (field.transform) {
						value = field.transform(value, prev);
					}

					const nextValues = {
						...prev,
						[key]: value
					} as TValues;

					if (validateOnChange) {
						void runFieldValidation(key, nextValues);
					}

					return nextValues;
				});

				setDirty((prev) => ({
					...prev,
					[key]: true
				}));
			};

			const onBlur: FieldBindings<TValues[K]>['onBlur'] = () => {
				setTouched((prev) => ({
					...prev,
					[key]: true
				}));

				if (validateOnBlur) {
					void runFieldValidation(key, values);
				}
			};

			return {
				label: field.label,
				type: fieldType,
				labelIcon: field.labelIcon,
				value: values[key],
				error: fieldError,
				editable: fieldEditable,
				disabled: inputDisabled,
				readOnly: inputReadOnly,
				hasError,
				helperText,
				setType: (type) => setFieldType(key, type),
				onChange,
				onBlur,
				inputProps: {
					label: field.label,
					type: fieldType === 'textarea' ? 'text' : fieldType,
					multiline: fieldType === 'textarea',
					labelIcon: field.labelIcon,
					value: values[key],
					placeholder: field.placeholder,
					endIcon: field.endIcon,
					onChange,
					onBlur,
					editable: fieldEditable,
					disabled: inputDisabled,
					readOnly: inputReadOnly,
					error: hasError,
					helperText
				}
			};
		},
		[
			dirty,
			errors,
			fields,
			touched,
			showValidationErrors,
			validateOnBlur,
			validateOnChange,
			runFieldValidation,
			setFieldType,
			editable,
			disabled,
			readOnly,
			types,
			values
		]
	);

	const fieldBindings = useMemo(
		() =>
			Object.fromEntries(
				fields.map((field) => [field.key, getField(field.key)])
			) as UseFormReturn<TValues>['fields'],
		[fields, getField]
	);

	const validate = useCallback(async () => {
		const nextErrors = createInitialErrors(fields) as Record<
			FieldKey<TValues>,
			string
		>;

		let isValid = true;

		for (const field of fields) {
			const result = await validateField(
				field,
				values[field.key],
				values
			);

			if (!result.valid) {
				isValid = false;
				nextErrors[field.key] = result.error ?? 'Invalid value.';
			}
		}

		setErrors(nextErrors);
		setTouched((prev) => {
			const nextTouched = { ...prev };

			for (const field of fields) {
				nextTouched[field.key] = true;
			}

			return nextTouched;
		});
		setShowValidationErrors(true);

		return isValid;
	}, [fields, values]);

	const reset = useCallback(() => {
		validationIds.current = {};
		setValues(getInitialValues());

		setTypes(
			Object.fromEntries(
				fields.map((field) => [field.key, field.type])
			) as Record<FieldKey<TValues>, FieldType>
		);

		setErrors(createInitialErrors(fields));

		setDirty(createInitialBooleans(fields));

		setTouched(createInitialBooleans(fields));
		setShowValidationErrors(false);
	}, [fields, getInitialValues]);

	const setValue = useCallback(
		<K extends FieldKey<TValues>>(key: K, value: TValues[K]) => {
			setValues((prev) => ({
				...prev,
				[key]: value
			}));
		},
		[]
	);

	const setValuesPartial = useCallback((nextValues: Partial<TValues>) => {
		setValues((prev) => ({
			...prev,
			...nextValues
		}));
	}, []);

	const setError = useCallback(
		<K extends FieldKey<TValues>>(key: K, error: string) => {
			setErrors((prev) => ({
				...prev,
				[key]: error
			}));
		},
		[]
	);

	return {
		getField,
		fields: fieldBindings,
		values,
		errors,
		dirty,
		touched,
		isDirty: useMemo(() => Object.values(dirty).some(Boolean), [dirty]),
		isTouched: useMemo(
			() => Object.values(touched).some(Boolean),
			[touched]
		),
		isValid: useMemo(
			() => Object.values(errors).every((e) => !e),
			[errors]
		),
		editable,
		disabled,
		readOnly,
		setEditable,
		setDisabled,
		setReadOnly,
		validate,
		validateField: validateSingleField,
		reset,
		setValue,
		setValues: setValuesPartial,
		setError
	};
};
