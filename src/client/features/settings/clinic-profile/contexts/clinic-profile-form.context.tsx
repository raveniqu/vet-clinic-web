import type { DeepKeys, DeepValue, FormValidateFn } from "@tanstack/react-form";
import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useBlocker } from "@tanstack/react-router";
import type { ReactNode, RefObject } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useUpdateClinicProfileMutation } from "#/client/caches/core/mutates/update-clinic-profile.mutate";
import { getClinicProfileQuery } from "#/client/caches/core/queries/get-clinic-profile.query";
import { useAppForm } from "#/client/shared/components/app-form";
import type { MultiStepFormApi } from "#/client/shared/hooks/use-multi-step-form";
import { createStepFormSubmitValidator } from "#/client/shared/hooks/use-multi-step-form";
import type { ClinicProfileDto } from "#/shared/schemas/core/core-responses.schema";
import {
	areClinicProfileFormValuesEqual,
	focusFirstInvalidClinicProfileField,
	mapClinicProfileDtoToFormValues,
	mapFormValuesToUpdateClinicProfileInput,
} from "../helpers/clinic-profile-form.helper";
import type { ClinicProfileFormValues } from "../models/clinic-profile-form.model";
import { clinicProfileFormSchema } from "../models/clinic-profile-form.model";

export type ClinicProfileFormApi = MultiStepFormApi<ClinicProfileFormValues>;

interface ClinicProfileFormContextValue {
	form: ClinicProfileFormApi;
	clinicProfile: ClinicProfileDto;
	isEditing: boolean;
	isDirty: boolean;
	isSubmitting: boolean;
	isDiscardDialogOpen: boolean;
	clinicNameInputRef: RefObject<HTMLInputElement | null>;
	setFieldValue: <TKey extends keyof ClinicProfileFormValues>(
		field: TKey,
		value: ClinicProfileFormValues[TKey],
	) => void;
	setMultipleFields: (patch: Partial<ClinicProfileFormValues>) => void;
	startEditing: () => void;
	requestCancel: () => void;
	confirmDiscardChanges: () => void;
	handleDiscardDialogOpenChange: (nextOpen: boolean) => void;
	submitForm: () => Promise<void>;
}

const ClinicProfileFormContext =
	createContext<ClinicProfileFormContextValue | null>(null);

export function ClinicProfileFormProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { data: clinicProfile } = useQuery(getClinicProfileQuery());
	const updateMutation = useUpdateClinicProfileMutation();

	const [isEditing, setIsEditing] = useState(false);
	const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
	const clinicNameInputRef = useRef<HTMLInputElement | null>(null);
	const shouldFocusOnEditRef = useRef(false);

	const baselineValues = useMemo(
		() => mapClinicProfileDtoToFormValues(clinicProfile),
		[clinicProfile],
	);

	const validateOnSubmit = useMemo(
		() => createStepFormSubmitValidator(clinicProfileFormSchema),
		[],
	);

	const submitHandlerRef = useRef<
		((values: ClinicProfileFormValues) => Promise<void>) | null
	>(null);

	const form = useAppForm<
		ClinicProfileFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<ClinicProfileFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: baselineValues,
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmitInvalid: ({ formApi }) => {
			const failedKeys = Object.keys(formApi.getAllErrors().fields);
			focusFirstInvalidClinicProfileField(failedKeys);
		},
		onSubmit: async ({ value }) => {
			const parsed = clinicProfileFormSchema.parse(value);
			await submitHandlerRef.current?.(parsed);
		},
	});

	const formValues = useStore(form.store, (state) => state.values);
	const formIsSubmitting = useStore(form.store, (state) => state.isSubmitting);

	const isDirty = useMemo(
		() =>
			isEditing && !areClinicProfileFormValuesEqual(formValues, baselineValues),
		[isEditing, formValues, baselineValues],
	);

	const isSubmitting = formIsSubmitting || updateMutation.isPending;

	const blocker = useBlocker({
		shouldBlockFn: () => isEditing && isDirty && !isSubmitting,
		enableBeforeUnload: () => isEditing && isDirty && !isSubmitting,
		withResolver: true,
	});

	const clearFieldSubmitError = useCallback(
		(fieldKey: keyof ClinicProfileFormValues) => {
			const meta = form.getFieldMeta(fieldKey);
			if (!meta?.errorMap?.onSubmit) return;
			form.setFieldMeta(fieldKey, (prev) => ({
				isValidating: prev?.isValidating ?? false,
				isTouched: prev?.isTouched ?? false,
				isBlurred: prev?.isBlurred ?? false,
				isDirty: prev?.isDirty ?? false,
				errorSourceMap: prev?.errorSourceMap ?? {},
				_arrayVersion: prev?._arrayVersion ?? 0,
				_pendingValidationsCount: prev?._pendingValidationsCount ?? 0,
				errorMap: { ...prev?.errorMap, onSubmit: undefined },
			}));
		},
		[form],
	);

	const setFieldValue = useCallback(
		<TKey extends keyof ClinicProfileFormValues>(
			field: TKey,
			value: ClinicProfileFormValues[TKey],
		) => {
			const fieldKey = field as DeepKeys<ClinicProfileFormValues>;
			form.setFieldValue(
				fieldKey,
				value as DeepValue<
					ClinicProfileFormValues,
					DeepKeys<ClinicProfileFormValues>
				>,
			);
			clearFieldSubmitError(field);
		},
		[form, clearFieldSubmitError],
	);

	const setMultipleFields = useCallback(
		(patch: Partial<ClinicProfileFormValues>) => {
			for (const [key, value] of Object.entries(patch)) {
				if (value === undefined) continue;
				const fieldKey = key as keyof ClinicProfileFormValues;
				form.setFieldValue(
					fieldKey,
					value as ClinicProfileFormValues[typeof fieldKey],
				);
				clearFieldSubmitError(fieldKey);
			}
		},
		[form, clearFieldSubmitError],
	);

	useEffect(() => {
		if (!isEditing) {
			form.reset(baselineValues);
		}
	}, [baselineValues, form, isEditing]);

	useEffect(() => {
		if (isEditing && shouldFocusOnEditRef.current) {
			shouldFocusOnEditRef.current = false;
			clinicNameInputRef.current?.focus();
		}
	}, [isEditing]);

	submitHandlerRef.current = async (values: ClinicProfileFormValues) => {
		const payload = mapFormValuesToUpdateClinicProfileInput(values);
		const updated = await updateMutation.mutateAsync(payload);
		form.reset(mapClinicProfileDtoToFormValues(updated));
		setIsEditing(false);
	};

	const startEditing = useCallback(() => {
		form.reset(baselineValues);
		shouldFocusOnEditRef.current = true;
		setIsEditing(true);
	}, [baselineValues, form]);

	const requestCancel = useCallback(() => {
		if (isSubmitting) return;
		if (isDirty) {
			setIsCancelDialogOpen(true);
			return;
		}
		form.reset(baselineValues);
		setIsEditing(false);
	}, [baselineValues, form, isDirty, isSubmitting]);

	const confirmDiscardChanges = useCallback(() => {
		form.reset(baselineValues);
		setIsEditing(false);
		setIsCancelDialogOpen(false);
		if (blocker.status === "blocked") {
			blocker.proceed();
		}
	}, [baselineValues, blocker, form]);

	const handleDiscardDialogOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				setIsCancelDialogOpen(false);
				if (blocker.status === "blocked") {
					blocker.reset();
				}
			}
		},
		[blocker],
	);

	const submitForm = useCallback(async () => {
		if (!isEditing || isSubmitting) return;
		await form.handleSubmit();
	}, [form, isEditing, isSubmitting]);

	const isDiscardDialogOpen =
		isCancelDialogOpen || blocker.status === "blocked";

	const contextValue = useMemo<ClinicProfileFormContextValue>(
		() => ({
			form,
			clinicProfile,
			isEditing,
			isDirty,
			isSubmitting,
			isDiscardDialogOpen,
			clinicNameInputRef,
			setFieldValue,
			setMultipleFields,
			startEditing,
			requestCancel,
			confirmDiscardChanges,
			handleDiscardDialogOpenChange,
			submitForm,
		}),
		[
			form,
			clinicProfile,
			isEditing,
			isDirty,
			isSubmitting,
			isDiscardDialogOpen,
			setFieldValue,
			setMultipleFields,
			startEditing,
			requestCancel,
			confirmDiscardChanges,
			handleDiscardDialogOpenChange,
			submitForm,
		],
	);

	return (
		<ClinicProfileFormContext.Provider value={contextValue}>
			{children}
		</ClinicProfileFormContext.Provider>
	);
}

export function useClinicProfileFormContext(): ClinicProfileFormContextValue {
	const context = useContext(ClinicProfileFormContext);
	if (!context) {
		throw new Error(
			"useClinicProfileFormContext must be used inside ClinicProfileFormProvider",
		);
	}
	return context;
}
