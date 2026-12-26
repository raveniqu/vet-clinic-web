import type { FormValidateFn } from "@tanstack/react-form";
import { useStore } from "@tanstack/react-form";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { useCreateServiceCatalogMutation } from "#/client/caches/core/mutates/create-service-catalog.mutate";
import { useAppForm } from "#/client/shared/components/app-form";
import type {
	MultiStepFormApi,
	WizardStepNumber,
} from "#/client/shared/hooks/use-multi-step-form";
import {
	createStepFormSubmitValidator,
	resolveFirstFailedWizardStep,
	useMultiStepForm,
} from "#/client/shared/hooks/use-multi-step-form";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { mapCreateFormValuesToInput } from "../helpers/clinic-services.helper";
import type { ClinicServiceCreateFormValues } from "../models/clinic-services-create-form.model";
import {
	CLINIC_SERVICE_STEP_SCHEMAS,
	clinicServiceCreateFullSchema,
	clinicServiceDraftSchema,
	createInitialClinicServiceValues,
	INITIAL_CLINIC_SERVICE_CREATE_VALUES,
	resolveClinicServiceCreateFieldStep,
} from "../models/clinic-services-create-form.model";

export type ClinicServicesCreateFormApi =
	MultiStepFormApi<ClinicServiceCreateFormValues>;

interface ClinicServicesCreateFormContextValue {
	form: ClinicServicesCreateFormApi;
	isOpen: boolean;
	currentStep: WizardStepNumber;
	isSubmitting: boolean;
	isDraftSaving: boolean;
	canSaveDraft: boolean;
	isCreateCategoryMode: boolean;
	isInlineCategoryPending: boolean;
	setIsInlineCategoryPending: (pending: boolean) => void;
	isDiscardDialogOpen: boolean;
	openCreateSheet: (preselectedCategoryId?: number) => void;
	handleSheetOpenChange: (nextOpen: boolean) => void;
	confirmDiscardCreate: () => void;
	handleDiscardDialogOpenChange: (nextOpen: boolean) => void;
	setFieldValue: <TField extends keyof ClinicServiceCreateFormValues>(
		field: TField,
		value: ClinicServiceCreateFormValues[TField],
	) => void;
	nextStep: () => boolean;
	prevStep: () => void;
	goToStep: (step: WizardStepNumber) => void;
	submitForm: () => Promise<void>;
	saveAsDraft: () => Promise<boolean>;
	openInPlaceCategoryCreate: () => void;
	cancelInPlaceCategoryCreate: () => void;
	handleCategoryCreatedInPlace: (category: ServiceCategoryDto) => void;
}

const ClinicServicesCreateFormContext =
	createContext<ClinicServicesCreateFormContextValue | null>(null);

export function ClinicServicesCreateFormProvider({
	children,
}: {
	children: ReactNode;
}) {
	const createCatalogMutation = useCreateServiceCatalogMutation();

	const [isOpen, setIsOpen] = useState(false);
	const [isCreateCategoryMode, setIsCreateCategoryMode] = useState(false);
	const [isInlineCategoryPending, setIsInlineCategoryPending] = useState(false);
	const [isDraftSaving, setIsDraftSaving] = useState(false);
	const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);
	const baselineValuesRef = useRef<ClinicServiceCreateFormValues>(
		INITIAL_CLINIC_SERVICE_CREATE_VALUES,
	);

	const validateOnSubmit = useMemo(
		() => createStepFormSubmitValidator(clinicServiceCreateFullSchema),
		[],
	);

	const submitHandlerRef = useRef<
		((values: ClinicServiceCreateFormValues) => Promise<void>) | null
	>(null);
	const invalidHandlerRef = useRef<
		((failedKeys: readonly string[]) => void) | null
	>(null);

	const form = useAppForm<
		ClinicServiceCreateFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<ClinicServiceCreateFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: INITIAL_CLINIC_SERVICE_CREATE_VALUES,
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmitInvalid: ({ formApi }) => {
			const failedKeys = Object.keys(formApi.getAllErrors().fields);
			invalidHandlerRef.current?.(failedKeys);
		},
		onSubmit: async ({ value }) => {
			const parsed = clinicServiceCreateFullSchema.parse(value);
			await submitHandlerRef.current?.(parsed);
		},
	});

	const multiStep = useMultiStepForm<ClinicServiceCreateFormValues>({
		form,
		resetValues: INITIAL_CLINIC_SERVICE_CREATE_VALUES,
		totalSteps: 3,
		stepSchemas: CLINIC_SERVICE_STEP_SCHEMAS,
	});

	const {
		currentStep,
		setCurrentStep,
		clearAllSubmitErrors,
		validateStep,
		setFieldValue,
		nextStep,
		prevStep,
		goToStep,
		submitForm,
		resetFormState,
	} = multiStep;

	invalidHandlerRef.current = (failedKeys) => {
		if (failedKeys.length === 0) return;
		const firstStep = resolveFirstFailedWizardStep(
			failedKeys,
			resolveClinicServiceCreateFieldStep,
			3,
		);
		if (firstStep !== currentStep) {
			setCurrentStep(firstStep);
		}
	};

	const formValues = useStore(form.store, (state) => state.values);
	const formIsSubmitting = useStore(form.store, (state) => state.isSubmitting);
	const isSubmitting =
		formIsSubmitting || isDraftSaving || createCatalogMutation.isPending;

	const canSaveDraft = useMemo(() => {
		if (isCreateCategoryMode) return false;
		const parsedId = Number(formValues.serviceCategoryId);
		return (
			Number.isInteger(parsedId) &&
			parsedId > 0 &&
			formValues.serviceName.trim().length > 0
		);
	}, [
		formValues.serviceCategoryId,
		formValues.serviceName,
		isCreateCategoryMode,
	]);

	const isDirty = useMemo(() => {
		if (!isOpen) return false;
		const base = baselineValuesRef.current;
		return (Object.keys(base) as (keyof ClinicServiceCreateFormValues)[]).some(
			(key) => !Object.is(formValues[key], base[key]),
		);
	}, [formValues, isOpen]);

	submitHandlerRef.current = async (values: ClinicServiceCreateFormValues) => {
		const payload = mapCreateFormValuesToInput(values, "ACTIVE");
		await createCatalogMutation.mutateAsync(payload);
		setIsCreateCategoryMode(false);
		setIsDiscardDialogOpen(false);
		setIsOpen(false);
		resetFormState(INITIAL_CLINIC_SERVICE_CREATE_VALUES);
	};

	const openCreateSheet = useCallback(
		(preselectedCategoryId?: number) => {
			const initial = createInitialClinicServiceValues(preselectedCategoryId);
			baselineValuesRef.current = initial;
			resetFormState(initial);
			if (preselectedCategoryId && preselectedCategoryId > 0) {
				goToStep(2);
			}
			setIsCreateCategoryMode(false);
			setIsDiscardDialogOpen(false);
			setIsOpen(true);
		},
		[goToStep, resetFormState],
	);

	const closeAndReset = useCallback(() => {
		setIsCreateCategoryMode(false);
		setIsDraftSaving(false);
		setIsDiscardDialogOpen(false);
		setIsOpen(false);
		baselineValuesRef.current = INITIAL_CLINIC_SERVICE_CREATE_VALUES;
		resetFormState(INITIAL_CLINIC_SERVICE_CREATE_VALUES);
	}, [resetFormState]);

	const saveAsDraft = useCallback(async (): Promise<boolean> => {
		const values = form.store.state.values;
		const parsed = clinicServiceDraftSchema.safeParse(values);
		if (!parsed.success) {
			setIsDiscardDialogOpen(false);
			const firstStep = resolveFirstFailedWizardStep(
				parsed.error.issues.map((issue) => String(issue.path[0] ?? "")),
				resolveClinicServiceCreateFieldStep,
				3,
			);
			goToStep(firstStep);
			validateStep(firstStep);
			return false;
		}

		clearAllSubmitErrors();
		setIsDraftSaving(true);
		try {
			const payload = mapCreateFormValuesToInput(parsed.data, "DRAFT");
			await createCatalogMutation.mutateAsync(payload);
			closeAndReset();
			return true;
		} finally {
			setIsDraftSaving(false);
		}
	}, [
		clearAllSubmitErrors,
		closeAndReset,
		createCatalogMutation,
		form,
		goToStep,
		validateStep,
	]);

	const handleSheetOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				openCreateSheet();
				return;
			}
			if (isSubmitting) return;
			if (isDirty || isCreateCategoryMode) {
				setIsDiscardDialogOpen(true);
				return;
			}
			closeAndReset();
		},
		[
			closeAndReset,
			isCreateCategoryMode,
			isDirty,
			isSubmitting,
			openCreateSheet,
		],
	);

	const confirmDiscardCreate = useCallback(() => {
		closeAndReset();
	}, [closeAndReset]);

	const handleDiscardDialogOpenChange = useCallback((nextOpen: boolean) => {
		if (!nextOpen) {
			setIsDiscardDialogOpen(false);
		}
	}, []);

	const openInPlaceCategoryCreate = useCallback(() => {
		setIsCreateCategoryMode(true);
	}, []);

	const cancelInPlaceCategoryCreate = useCallback(() => {
		setIsCreateCategoryMode(false);
	}, []);

	const handleCategoryCreatedInPlace = useCallback(
		(category: ServiceCategoryDto) => {
			setFieldValue("serviceCategoryId", String(category.serviceCategoryId));
			setIsCreateCategoryMode(false);
		},
		[setFieldValue],
	);

	const value = useMemo<ClinicServicesCreateFormContextValue>(
		() => ({
			form,
			isOpen,
			currentStep,
			isSubmitting,
			isDraftSaving,
			canSaveDraft,
			isCreateCategoryMode,
			isInlineCategoryPending,
			setIsInlineCategoryPending,
			isDiscardDialogOpen,
			openCreateSheet,
			handleSheetOpenChange,
			confirmDiscardCreate,
			handleDiscardDialogOpenChange,
			setFieldValue,
			nextStep,
			prevStep,
			goToStep,
			submitForm,
			saveAsDraft,
			openInPlaceCategoryCreate,
			cancelInPlaceCategoryCreate,
			handleCategoryCreatedInPlace,
		}),
		[
			form,
			isOpen,
			currentStep,
			isSubmitting,
			isDraftSaving,
			canSaveDraft,
			isCreateCategoryMode,
			isInlineCategoryPending,
			isDiscardDialogOpen,
			openCreateSheet,
			handleSheetOpenChange,
			confirmDiscardCreate,
			handleDiscardDialogOpenChange,
			setFieldValue,
			nextStep,
			prevStep,
			goToStep,
			submitForm,
			saveAsDraft,
			openInPlaceCategoryCreate,
			cancelInPlaceCategoryCreate,
			handleCategoryCreatedInPlace,
		],
	);

	return (
		<ClinicServicesCreateFormContext.Provider value={value}>
			{children}
		</ClinicServicesCreateFormContext.Provider>
	);
}

export function useClinicServicesCreateFormContext(): ClinicServicesCreateFormContextValue {
	const context = useContext(ClinicServicesCreateFormContext);
	if (!context) {
		throw new Error(
			"useClinicServicesCreateFormContext must be used inside ClinicServicesCreateFormProvider",
		);
	}
	return context;
}
