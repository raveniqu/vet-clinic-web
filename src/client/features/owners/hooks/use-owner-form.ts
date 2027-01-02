import type { FormValidateFn } from "@tanstack/react-form";
import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRegisterOwnerMutation } from "#/client/caches/owners/mutates/register-owner.mutate";
import { useUpdateOwnerMutation } from "#/client/caches/owners/mutates/update-owner.mutate";
import { getOwnerByIdQuery } from "#/client/caches/owners/queries/get-owner-by-id.query";
import { useAppForm } from "#/client/shared/components/app-form";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";
import {
	createStepFormSubmitValidator,
	resolveFirstFailedWizardStep,
	useMultiStepForm,
} from "#/client/shared/hooks/use-multi-step-form";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
import type { OwnerDetailsResponse } from "#/shared/schemas/owners/owner-responses.schema";
import {
	parseOwnerConflictError,
	parseOwnerUnprocessableError,
} from "../helpers/owner-error.helper";
import {
	applyOwnerFormFieldSideEffects,
	mapFormValuesToWritePayload,
	mapOwnerDetailsToFormValues,
} from "../helpers/owner-form-mapper.helper";
import type { OwnerFormValues } from "../models/owner-form.model";
import {
	INITIAL_OWNER_FORM_VALUES,
	OWNER_STEP_SCHEMAS,
	ownerFormFullSchema,
	resolveOwnerFieldStep,
} from "../models/owner-form.model";

export interface UseOwnerFormOptions {
	onCreated?: (owner: OwnerDetailsResponse) => void;
	onUpdated?: (updated: {
		ownerId: number;
		payload: OwnerWritePayload;
	}) => void | Promise<void>;
	onCreateSubmit?: (
		payload: OwnerWritePayload,
	) => Promise<OwnerDetailsResponse>;
}

export function useOwnerForm(options?: UseOwnerFormOptions) {
	const [isOpen, setLocalOpen] = useState(false);
	const [mode, setMode] = useState<"create" | "edit">("create");
	const [editingOwnerId, setEditingOwnerId] = useState<number | null>(null);
	const [conflictBanner, setConflictBanner] = useState<string | null>(null);

	const isEdit = mode === "edit";

	const ownerQuery = useQuery({
		...getOwnerByIdQuery(editingOwnerId ?? 0),
		enabled: isOpen && isEdit && editingOwnerId !== null && editingOwnerId > 0,
	});

	const registerMutation = useRegisterOwnerMutation();
	const updateMutation = useUpdateOwnerMutation();

	const submitHandlerRef = useRef<
		((values: OwnerFormValues) => Promise<void>) | null
	>(null);
	const invalidHandlerRef = useRef<
		((failedKeys: readonly string[]) => void) | null
	>(null);
	const onCreatedRef = useRef(options?.onCreated);
	onCreatedRef.current = options?.onCreated;
	const onUpdatedRef = useRef(options?.onUpdated);
	onUpdatedRef.current = options?.onUpdated;
	const onCreateSubmitRef = useRef(options?.onCreateSubmit);
	onCreateSubmitRef.current = options?.onCreateSubmit;
	const hydratedKeyRef = useRef<string | null>(null);

	const validateOnSubmit = useMemo(
		() => createStepFormSubmitValidator(ownerFormFullSchema),
		[],
	);

	const form = useAppForm<
		OwnerFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<OwnerFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: INITIAL_OWNER_FORM_VALUES,
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmitInvalid: ({ formApi }) => {
			const failedKeys = Object.keys(formApi.getAllErrors().fields);
			invalidHandlerRef.current?.(failedKeys);
		},
		onSubmit: async ({ value }) => {
			const parsed = ownerFormFullSchema.parse(value);
			await submitHandlerRef.current?.(parsed);
		},
	});

	const multiStep = useMultiStepForm<OwnerFormValues>({
		form,
		resetValues: INITIAL_OWNER_FORM_VALUES,
		totalSteps: 2,
		stepSchemas: OWNER_STEP_SCHEMAS,
		onFieldChangeSideEffects: applyOwnerFormFieldSideEffects,
	});

	const {
		currentStep,
		setFieldValue,
		setMultipleFields,
		setFieldSubmitError,
		nextStep,
		prevStep,
		goToStep,
		submitForm,
		resetFormState,
	} = multiStep;

	invalidHandlerRef.current = (failedKeys) => {
		if (failedKeys.length > 0) {
			goToStep(
				resolveFirstFailedWizardStep(
					failedKeys,
					(key) => resolveOwnerFieldStep(key, form.state.values.ownerType),
					2,
				),
			);
		}
	};

	const formIsSubmitting = useStore(form.store, (state) => state.isSubmitting);

	const setIsOpen = useCallback((nextOpen: boolean) => {
		if (!nextOpen) {
			setConflictBanner(null);
			setEditingOwnerId(null);
		}
		setLocalOpen(nextOpen);
	}, []);

	const resetForm = useCallback(() => {
		setConflictBanner(null);
		resetFormState(INITIAL_OWNER_FORM_VALUES);
	}, [resetFormState]);

	const openCreate = useCallback(() => {
		setConflictBanner(null);
		hydratedKeyRef.current = "create";
		resetFormState(INITIAL_OWNER_FORM_VALUES);
		setMode("create");
		setEditingOwnerId(null);
		setLocalOpen(true);
	}, [resetFormState]);

	const openEdit = useCallback((ownerId: number) => {
		setConflictBanner(null);
		hydratedKeyRef.current = null;
		setMode("edit");
		setEditingOwnerId(ownerId);
		setLocalOpen(true);
	}, []);

	useEffect(() => {
		if (!isOpen) {
			hydratedKeyRef.current = null;
			return;
		}

		if (isEdit && ownerQuery.data && editingOwnerId !== null) {
			const nextHydrationKey = `${editingOwnerId}:${ownerQuery.dataUpdatedAt}`;
			if (hydratedKeyRef.current !== nextHydrationKey) {
				hydratedKeyRef.current = nextHydrationKey;
				resetFormState(mapOwnerDetailsToFormValues(ownerQuery.data));
			}
			return;
		}

		if (!isEdit && hydratedKeyRef.current !== "create") {
			hydratedKeyRef.current = "create";
			resetFormState(INITIAL_OWNER_FORM_VALUES);
		}
	}, [
		isOpen,
		isEdit,
		editingOwnerId,
		ownerQuery.data,
		ownerQuery.dataUpdatedAt,
		resetFormState,
	]);

	submitHandlerRef.current = async (values: OwnerFormValues) => {
		setConflictBanner(null);
		const payload = mapFormValuesToWritePayload(values);

		try {
			if (isEdit && editingOwnerId !== null) {
				await updateMutation.mutateAsync({
					ownerId: editingOwnerId,
					payload,
				});
				setIsOpen(false);
				await onUpdatedRef.current?.({
					ownerId: editingOwnerId,
					payload,
				});
				return;
			}

			const createdOwner = onCreateSubmitRef.current
				? await onCreateSubmitRef.current(payload)
				: await registerMutation.mutateAsync(payload);
			setIsOpen(false);
			resetForm();
			onCreatedRef.current?.(createdOwner);
		} catch (error) {
			const parsed = parseRpcError(error);
			if (parsed?.code === "CONFLICT") {
				const mapped = parseOwnerConflictError(parsed.detail);
				if (mapped) {
					setFieldSubmitError(mapped.field, mapped.message);
					setConflictBanner(mapped.message);
					if (mapped.field === "taxId") {
						goToStep(form.state.values.ownerType === "JURISTIC" ? 1 : 2);
						return;
					}
					goToStep(1);
					return;
				}
				setConflictBanner(parsed.detail);
				goToStep(1);
				return;
			}

			if (parsed?.code === "UNPROCESSABLE_ENTITY") {
				const mapped = parseOwnerUnprocessableError(parsed.detail);
				if (mapped) {
					setFieldSubmitError(mapped.field, mapped.message);
					goToStep(mapped.step);
					return;
				}
				const normalized = parsed.detail.toLowerCase();
				if (normalized.includes("owner type")) {
					setConflictBanner("ไม่สามารถเปลี่ยนแปลงประเภทลูกค้าหลังจากลงทะเบียนได้");
					goToStep(1);
					return;
				}
				if (normalized.includes("default")) {
					setConflictBanner("สามารถเลือกที่อยู่หลักได้เพียงรายการเดียวเท่านั้น");
					goToStep(1);
					return;
				}
				setConflictBanner("ข้อมูลบางส่วนไม่ผ่านเงื่อนไขของระบบ กรุณาตรวจสอบข้อมูลอีกครั้ง");
				goToStep(1);
			}
		}
	};

	const { refetch: refetchOwner } = ownerQuery;

	const retryLoadOwner = useCallback(() => {
		void refetchOwner();
	}, [refetchOwner]);

	const ownerCode = isEdit ? (ownerQuery.data?.ownerCode ?? null) : null;
	const isLoadingOwner = isEdit && isOpen && ownerQuery.isPending;
	const isLoadOwnerError = isEdit && isOpen && ownerQuery.isError;
	const isSubmitting =
		formIsSubmitting || registerMutation.isPending || updateMutation.isPending;

	return useMemo(
		() => ({
			form,
			mode,
			isEdit,
			editingOwnerId,
			ownerCode,
			isOpen,
			isLoadingOwner,
			isLoadOwnerError,
			conflictBanner,
			currentStep,
			isSubmitting,
			openCreate,
			openEdit,
			setIsOpen,
			setFieldValue,
			setMultipleFields,
			nextStep,
			prevStep,
			goToStep,
			submitForm,
			resetForm,
			retryLoadOwner,
		}),
		[
			form,
			mode,
			isEdit,
			editingOwnerId,
			ownerCode,
			isOpen,
			isLoadingOwner,
			isLoadOwnerError,
			conflictBanner,
			currentStep,
			isSubmitting,
			openCreate,
			openEdit,
			setIsOpen,
			setFieldValue,
			setMultipleFields,
			nextStep,
			prevStep,
			goToStep,
			submitForm,
			resetForm,
			retryLoadOwner,
		],
	);
}
