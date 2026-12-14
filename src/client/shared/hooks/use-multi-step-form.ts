import type {
	AnyFieldLikeMetaBase,
	DeepKeys,
	DeepValue,
	FormValidateFn,
	GlobalFormValidationError,
} from "@tanstack/react-form";
import { useSelector } from "@tanstack/react-form";
import { useCallback, useState } from "react";
import type { ZodType } from "zod";
import type { AppFormApi } from "#/client/shared/components/app-form";
import {
	createZodStepValidatorErrors,
	extractFormErrorMessage,
} from "#/client/shared/components/app-form";

export type WizardStepNumber = 1 | 2 | 3;

export type MultiStepFormApi<TValues extends Record<string, unknown>> =
	AppFormApi<TValues, FormValidateFn<TValues>>;

export interface UseMultiStepFormOptions<
	TValues extends Record<string, unknown>,
> {
	form: MultiStepFormApi<TValues>;
	resetValues: TValues;
	totalSteps?: 2 | 3;
	stepSchemas: Partial<Record<WizardStepNumber, ZodType>> & {
		1: ZodType;
	};
	onFieldChangeSideEffects?: <TField extends keyof TValues>(
		prev: TValues,
		field: TField,
		value: TValues[TField],
	) => TValues;
	onValidationFailed?: () => void;
}

export interface UseMultiStepFormReturn<
	TValues extends Record<string, unknown>,
> {
	currentStep: WizardStepNumber;
	setCurrentStep: (step: WizardStepNumber) => void;
	clearFieldError: (fieldName: string) => void;
	clearAllSubmitErrors: () => void;
	setFieldValue: <TField extends keyof TValues>(
		field: TField,
		value: TValues[TField],
	) => void;
	setMultipleFields: (patch: Partial<TValues>) => void;
	setFieldSubmitError: (
		field: Extract<keyof TValues, string>,
		message: string,
	) => void;
	validateStep: (step: WizardStepNumber) => boolean;
	nextStep: () => boolean;
	prevStep: () => void;
	goToStep: (step: WizardStepNumber) => void;
	submitForm: () => Promise<void>;
	resetFormState: (customValues?: TValues) => void;
}

function shallowEqualRecord<T extends Record<PropertyKey, unknown>>(
	a: T,
	b: T,
): boolean {
	if (Object.is(a, b)) return true;
	const keysA = Object.keys(a);
	const keysB = Object.keys(b);
	if (keysA.length !== keysB.length) return false;
	for (const key of keysA) {
		if (!Object.is(a[key], b[key])) return false;
	}
	return true;
}

function createInitialFieldMeta(
	prev: AnyFieldLikeMetaBase | undefined,
	patch: Partial<AnyFieldLikeMetaBase>,
): AnyFieldLikeMetaBase {
	return {
		isValidating: prev?.isValidating ?? false,
		isTouched: prev?.isTouched ?? false,
		isBlurred: prev?.isBlurred ?? false,
		isDirty: prev?.isDirty ?? false,
		errorMap: prev?.errorMap ?? {},
		errorSourceMap: prev?.errorSourceMap ?? {},
		_arrayVersion: prev?._arrayVersion ?? 0,
		_pendingValidationsCount: prev?._pendingValidationsCount ?? 0,
		...patch,
	};
}

export function createStepFormSubmitValidator<
	TValues extends Record<string, unknown>,
>(fullSchema: ZodType<TValues>): FormValidateFn<TValues> {
	return ({ value }): GlobalFormValidationError<TValues> | undefined => {
		const fieldErrors = createZodStepValidatorErrors(fullSchema, value);
		if (Object.keys(fieldErrors).length === 0) {
			return undefined;
		}
		return {
			fields: fieldErrors as GlobalFormValidationError<TValues>["fields"],
		};
	};
}

export function resolveFirstFailedWizardStep(
	failedFieldKeys: readonly string[],
	resolveFieldStep?: (fieldKey: string) => WizardStepNumber,
	maxStep: WizardStepNumber = 3,
): WizardStepNumber {
	if (!resolveFieldStep) return 1;

	let firstFailedStep: WizardStepNumber = maxStep;
	for (const key of failedFieldKeys) {
		const step = resolveFieldStep(key);
		if (step < firstFailedStep) {
			firstFailedStep = step;
		}
	}
	return firstFailedStep;
}

export function useFormValues<
	TValues extends Record<string, unknown>,
	const TKeys extends readonly (keyof TValues)[],
>(form: MultiStepFormApi<TValues>, keys: TKeys): Pick<TValues, TKeys[number]> {
	return useSelector(
		form.store,
		(state) => {
			const slice = {} as Pick<TValues, TKeys[number]>;
			for (const key of keys) {
				slice[key] = state.values[key];
			}
			return slice;
		},
		{ compare: shallowEqualRecord },
	);
}

export function useFormErrors<
	TValues extends Record<string, unknown>,
	const TKeys extends readonly (keyof TValues)[],
>(
	form: MultiStepFormApi<TValues>,
	keys: TKeys,
): Partial<Record<TKeys[number], string>> {
	return useSelector(
		form.store,
		(state) => {
			const slice = {} as Partial<Record<TKeys[number], string>>;
			const fieldMeta = state.fieldMeta as Record<
				string,
				{ errors?: readonly unknown[] } | undefined
			>;
			for (const key of keys) {
				const message = extractFormErrorMessage(
					fieldMeta[String(key)]?.errors?.[0],
				);
				if (message) {
					slice[key] = message;
				}
			}
			return slice;
		},
		{ compare: shallowEqualRecord },
	);
}

export function useFormField<
	TValues extends Record<string, unknown>,
	TKey extends keyof TValues,
>(form: MultiStepFormApi<TValues>, key: TKey): TValues[TKey] {
	return useSelector(form.store, (state) => state.values[key]);
}

export function useFormFieldError<
	TValues extends Record<string, unknown>,
	TKey extends keyof TValues,
>(form: MultiStepFormApi<TValues>, key: TKey): string | undefined {
	return useSelector(form.store, (state) => {
		const fieldMeta = state.fieldMeta as Record<
			string,
			{ errors?: readonly unknown[] } | undefined
		>;
		return extractFormErrorMessage(fieldMeta[String(key)]?.errors?.[0]);
	});
}

export function useMultiStepForm<TValues extends Record<string, unknown>>({
	form,
	resetValues,
	totalSteps = 3,
	stepSchemas,
	onFieldChangeSideEffects,
	onValidationFailed,
}: UseMultiStepFormOptions<TValues>): UseMultiStepFormReturn<TValues> {
	const [currentStep, setCurrentStep] = useState<WizardStepNumber>(1);

	const clearSubmitErrorOnField = useCallback(
		(fieldKey: DeepKeys<TValues>) => {
			const meta = form.getFieldMeta(fieldKey);
			if (!meta?.errorMap?.onSubmit) return;
			form.setFieldMeta(fieldKey, (prev) =>
				createInitialFieldMeta(prev, {
					errorMap: { ...prev?.errorMap, onSubmit: undefined },
				}),
			);
		},
		[form],
	);

	const clearAllSubmitErrors = useCallback(() => {
		const metaKeys = Object.keys(form.state.fieldMeta) as DeepKeys<TValues>[];
		for (const key of metaKeys) {
			clearSubmitErrorOnField(key);
		}
	}, [form, clearSubmitErrorOnField]);

	const applyStepErrors = useCallback(
		(fieldErrors: Partial<Record<Extract<keyof TValues, string>, string>>) => {
			const activeErrorKeys = new Set(Object.keys(fieldErrors));
			const existingKeys = Object.keys(
				form.state.fieldMeta,
			) as DeepKeys<TValues>[];

			for (const key of existingKeys) {
				if (!activeErrorKeys.has(String(key))) {
					clearSubmitErrorOnField(key);
				}
			}

			for (const [key, message] of Object.entries(fieldErrors)) {
				if (!message) continue;
				const fieldKey = key as DeepKeys<TValues>;
				form.setFieldMeta(fieldKey, (prev) =>
					createInitialFieldMeta(prev, {
						errorMap: { ...prev?.errorMap, onSubmit: message },
						errorSourceMap: { ...prev?.errorSourceMap, onSubmit: "form" },
					}),
				);
			}
		},
		[form, clearSubmitErrorOnField],
	);

	const setFieldSubmitError = useCallback(
		(field: Extract<keyof TValues, string>, message: string) => {
			const fieldKey = field as DeepKeys<TValues>;
			form.setFieldMeta(fieldKey, (prev) =>
				createInitialFieldMeta(prev, {
					isTouched: true,
					errorMap: { ...prev?.errorMap, onSubmit: message },
					errorSourceMap: { ...prev?.errorSourceMap, onSubmit: "form" },
				}),
			);
		},
		[form],
	);

	const clearFieldError = useCallback(
		(fieldName: string) => {
			clearSubmitErrorOnField(fieldName as DeepKeys<TValues>);
		},
		[clearSubmitErrorOnField],
	);

	const setFieldValue = useCallback(
		<TField extends keyof TValues>(field: TField, value: TValues[TField]) => {
			if (onFieldChangeSideEffects) {
				const nextValues = onFieldChangeSideEffects(
					form.state.values,
					field,
					value,
				);
				for (const key of Object.keys(nextValues) as (keyof TValues &
					string)[]) {
					if (
						key === field ||
						!Object.is(nextValues[key], form.state.values[key])
					) {
						const fieldKey = key as DeepKeys<TValues>;
						form.setFieldValue(
							fieldKey,
							nextValues[key] as DeepValue<TValues, DeepKeys<TValues>>,
						);
						clearSubmitErrorOnField(fieldKey);
					}
				}
				return;
			}

			const fieldKey = String(field) as DeepKeys<TValues>;
			form.setFieldValue(
				fieldKey,
				value as DeepValue<TValues, DeepKeys<TValues>>,
			);
			clearSubmitErrorOnField(fieldKey);
		},
		[form, onFieldChangeSideEffects, clearSubmitErrorOnField],
	);

	const setMultipleFields = useCallback(
		(patch: Partial<TValues>) => {
			for (const [key, value] of Object.entries(patch)) {
				if (value === undefined) continue;
				const fieldKey = key as DeepKeys<TValues>;
				form.setFieldValue(
					fieldKey,
					value as DeepValue<TValues, DeepKeys<TValues>>,
				);
				clearSubmitErrorOnField(fieldKey);
			}
		},
		[form, clearSubmitErrorOnField],
	);

	const validateStep = useCallback(
		(step: WizardStepNumber): boolean => {
			const schema = stepSchemas[step];
			if (!schema) return true;
			const fieldErrors = createZodStepValidatorErrors(
				schema,
				form.state.values,
			);
			if (Object.keys(fieldErrors).length === 0) {
				clearAllSubmitErrors();
				return true;
			}

			applyStepErrors(fieldErrors);
			return false;
		},
		[stepSchemas, form, clearAllSubmitErrors, applyStepErrors],
	);

	const nextStep = useCallback(() => {
		const isValid = validateStep(currentStep);
		if (!isValid) {
			onValidationFailed?.();
			return false;
		}

		if (currentStep < totalSteps) {
			setCurrentStep((step) => (step + 1) as WizardStepNumber);
			clearAllSubmitErrors();
			return true;
		}
		return true;
	}, [
		currentStep,
		totalSteps,
		validateStep,
		clearAllSubmitErrors,
		onValidationFailed,
	]);

	const prevStep = useCallback(() => {
		clearAllSubmitErrors();
		setCurrentStep((step) =>
			step > 1 ? ((step - 1) as WizardStepNumber) : step,
		);
	}, [clearAllSubmitErrors]);

	const goToStep = useCallback(
		(step: WizardStepNumber) => {
			if (step < 1 || step > totalSteps) return;
			clearAllSubmitErrors();
			setCurrentStep(step);
		},
		[totalSteps, clearAllSubmitErrors],
	);

	const submitForm = useCallback(async () => {
		await form.handleSubmit();
	}, [form]);

	const resetFormState = useCallback(
		(customValues?: TValues) => {
			const nextValues = customValues ?? resetValues;
			form.reset(nextValues);
			if (customValues) {
				setMultipleFields(customValues);
			}
			setCurrentStep(1);
		},
		[form, resetValues, setMultipleFields],
	);

	return {
		currentStep,
		setCurrentStep,
		clearFieldError,
		clearAllSubmitErrors,
		setFieldValue,
		setMultipleFields,
		setFieldSubmitError,
		validateStep,
		nextStep,
		prevStep,
		goToStep,
		submitForm,
		resetFormState,
	};
}
