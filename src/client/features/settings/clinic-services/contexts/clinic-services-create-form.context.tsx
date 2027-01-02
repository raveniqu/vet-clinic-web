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

export type ClinicServicesCreatePresentation = "sheet" | "dialog";

interface ClinicServicesCreateFormContextValue {
	form: ClinicServicesCreateFormApi;
	isOpen: boolean;
	presentation: ClinicServicesCreatePresentation;
	currentStep: WizardStepNumber;
	isSubmitting: boolean;
	isDraftSaving: boolean;
	canSaveDraft: boolean;
	isDiscardDialogOpen: boolean;
	openCreateSheet: (preselectedCategoryId?: number) => void;
	openCreateDialog: (preselectedCategoryId?: number) => void;
	handleSheetOpenChange: (nextOpen: boolean) => void;
	handleDialogOpenChange: (nextOpen: boolean) => void;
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
	const [presentation, setPresentation] =
		useState<ClinicServicesCreatePresentation>("sheet");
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
		const parsedId = Number(formValues.serviceCategoryId);
		return (
			Number.isInteger(parsedId) &&
			parsedId > 0 &&
			formValues.serviceName.trim().length > 0
		);
	}, [formValues.serviceCategoryId, formValues.serviceName]);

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
		setIsDiscardDialogOpen(false);
		setIsOpen(false);
		resetFormState(INITIAL_CLINIC_SERVICE_CREATE_VALUES);
	};

	const openWithPresentation = useCallback(
		(
			target: ClinicServicesCreatePresentation,
			preselectedCategoryId?: number,
		) => {
			const initial = createInitialClinicServiceValues(preselectedCategoryId);
			baselineValuesRef.current = initial;
			resetFormState(initial);
			if (preselectedCategoryId && preselectedCategoryId > 0) {
				goToStep(2);
			}
			setPresentation(target);
			setIsDiscardDialogOpen(false);
			setIsOpen(true);
		},
		[goToStep, resetFormState],
	);

	const openCreateSheet = useCallback(
		(preselectedCategoryId?: number) => {
			openWithPresentation("sheet", preselectedCategoryId);
		},
		[openWithPresentation],
	);

	const openCreateDialog = useCallback(
		(preselectedCategoryId?: number) => {
			openWithPresentation("dialog", preselectedCategoryId);
		},
		[openWithPresentation],
	);

	const closeAndReset = useCallback(() => {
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

	const requestCloseCreate = useCallback(() => {
		if (isSubmitting) return;
		if (isDirty) {
			setIsDiscardDialogOpen(true);
			return;
		}
		closeAndReset();
	}, [closeAndReset, isDirty, isSubmitting]);

	const handleSheetOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				openCreateSheet();
				return;
			}
			requestCloseCreate();
		},
		[openCreateSheet, requestCloseCreate],
	);

	const handleDialogOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				openCreateDialog();
				return;
			}
			requestCloseCreate();
		},
		[openCreateDialog, requestCloseCreate],
	);

	const confirmDiscardCreate = useCallback(() => {
		closeAndReset();
	}, [closeAndReset]);

	const handleDiscardDialogOpenChange = useCallback((nextOpen: boolean) => {
		if (!nextOpen) {
			setIsDiscardDialogOpen(false);
		}
	}, []);

	const value = useMemo<ClinicServicesCreateFormContextValue>(
		() => ({
			form,
			isOpen,
			presentation,
			currentStep,
			isSubmitting,
			isDraftSaving,
			canSaveDraft,
			isDiscardDialogOpen,
			openCreateSheet,
			openCreateDialog,
			handleSheetOpenChange,
			handleDialogOpenChange,
			confirmDiscardCreate,
			handleDiscardDialogOpenChange,
			setFieldValue,
			nextStep,
			prevStep,
			goToStep,
			submitForm,
			saveAsDraft,
		}),
		[
			form,
			isOpen,
			presentation,
			currentStep,
			isSubmitting,
			isDraftSaving,
			canSaveDraft,
			isDiscardDialogOpen,
			openCreateSheet,
			openCreateDialog,
			handleSheetOpenChange,
			handleDialogOpenChange,
			confirmDiscardCreate,
			handleDiscardDialogOpenChange,
			setFieldValue,
			nextStep,
			prevStep,
			goToStep,
			submitForm,
			saveAsDraft,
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
