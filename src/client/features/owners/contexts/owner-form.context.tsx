import type { Context, ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import type {
	MultiStepFormApi,
	WizardStepNumber,
} from "#/client/shared/hooks/use-multi-step-form";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
import type { OwnerDetailsResponse } from "#/shared/schemas/owners/owner-responses.schema";
import { useOwnerForm } from "../hooks/use-owner-form";
import type { OwnerFormValues } from "../models/owner-form.model";

export interface OwnerFormContextValue {
	form: MultiStepFormApi<OwnerFormValues>;
	mode: "create" | "edit";
	isEdit: boolean;
	editingOwnerId: number | null;
	ownerCode: string | null;
	isOpen: boolean;
	isLoadingOwner: boolean;
	isLoadOwnerError: boolean;
	conflictBanner: string | null;
	currentStep: WizardStepNumber;
	isSubmitting: boolean;
	openCreate: () => void;
	openEdit: (ownerId: number) => void;
	setIsOpen: (open: boolean) => void;
	setFieldValue: <TField extends keyof OwnerFormValues>(
		field: TField,
		value: OwnerFormValues[TField],
	) => void;
	setMultipleFields: (patch: Partial<OwnerFormValues>) => void;
	nextStep: () => boolean;
	prevStep: () => void;
	goToStep: (step: WizardStepNumber) => void;
	submitForm: () => Promise<void>;
	resetForm: () => void;
	retryLoadOwner: () => void;
}

const OwnerFormContext: Context<OwnerFormContextValue | null> =
	(import.meta.hot?.data.ownerFormContext as
		| Context<OwnerFormContextValue | null>
		| undefined) ?? createContext<OwnerFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.ownerFormContext = OwnerFormContext;
}

export interface OwnerFormProviderProps {
	children: ReactNode;
	onCreated?: (owner: OwnerDetailsResponse) => void;
	onUpdated?: (updated: {
		ownerId: number;
		payload: OwnerWritePayload;
	}) => void | Promise<void>;
	onCreateSubmit?: (
		payload: OwnerWritePayload,
	) => Promise<OwnerDetailsResponse>;
}

export function OwnerFormProvider({
	children,
	onCreated,
	onUpdated,
	onCreateSubmit,
}: OwnerFormProviderProps) {
	const formController = useOwnerForm({
		onCreated,
		onUpdated,
		onCreateSubmit,
	});

	const value = useMemo<OwnerFormContextValue>(
		() => formController,
		[formController],
	);

	return (
		<OwnerFormContext.Provider value={value}>
			<formController.form.AppForm>{children}</formController.form.AppForm>
		</OwnerFormContext.Provider>
	);
}

export function useOwnerFormContext(): OwnerFormContextValue {
	const context = useContext(OwnerFormContext);
	if (!context) {
		throw new Error(
			"useOwnerFormContext must be used inside <OwnerFormProvider>",
		);
	}
	return context;
}
