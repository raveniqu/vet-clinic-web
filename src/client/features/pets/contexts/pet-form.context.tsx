import type { ReactNode, RefObject } from "react";
import { createContext, useContext, useMemo } from "react";
import type {
	WizardFormApi,
	WizardStepNumber,
} from "#/client/shared/hooks/use-wizard-form";
import type { OwnerDetailsResponse } from "#/shared/schemas/owners.schema";
import type { PetUpdatedPayload } from "../hooks/use-pet-form";
import { usePetForm } from "../hooks/use-pet-form";
import type {
	PetBreedOption,
	PetEditableRecord,
	PetFormValues,
	PetOwnerSnapshot,
	PetSpeciesOption,
	SelectedOwnerSummary,
} from "../models/pet-form.model";

export interface PetFormContextValue {
	form: WizardFormApi<PetFormValues>;
	formRef: RefObject<HTMLFormElement | null>;
	isEdit: boolean;
	editingPetId: number | null;
	petCode: string | null;
	initialOwnerId: number | null;
	initialSpeciesId: number | null;
	initialSpeciesName: string | null;
	isOpen: boolean;
	isLoadingPet: boolean;
	isLoadPetError: boolean;
	currentStep: WizardStepNumber;
	isSubmitting: boolean;
	selectedOwnerSummary: SelectedOwnerSummary | null;
	selectedOwnerDetail: PetOwnerSnapshot | null;
	customSpecies: PetSpeciesOption[];
	customBreeds: PetBreedOption[];
	isNewOwnerModalOpen: boolean;
	setSelectedOwnerSummary: (summary: SelectedOwnerSummary | null) => void;
	setSelectedOwnerDetail: (detail: PetOwnerSnapshot | null) => void;
	setIsNewOwnerModalOpen: (open: boolean) => void;
	registerCustomSpecies: (species: PetSpeciesOption) => void;
	registerCustomBreed: (breed: PetBreedOption) => void;
	openCreate: () => void;
	openEdit: (petId: number) => void;
	setIsOpen: (open: boolean) => void;
	setFieldValue: <TField extends keyof PetFormValues>(
		field: TField,
		value: PetFormValues[TField],
	) => void;
	setMultipleFields: (patch: Partial<PetFormValues>) => void;
	nextStep: () => boolean;
	prevStep: () => void;
	goToStep: (step: WizardStepNumber) => void;
	submitForm: () => Promise<void>;
	resetForm: () => void;
	retryLoadPet: () => void;
	handleOwnerCreated: (owner: OwnerDetailsResponse) => void;
}

const PetFormContext = createContext<PetFormContextValue | null>(null);

export interface PetFormProviderProps {
	children: ReactNode;
	editablePet?: PetEditableRecord | null;
	onPetUpdated?: (payload: PetUpdatedPayload) => void;
}

export function PetFormProvider({
	children,
	editablePet,
	onPetUpdated,
}: PetFormProviderProps) {
	const formController = usePetForm({ editablePet, onPetUpdated });

	const value = useMemo<PetFormContextValue>(
		() => formController,
		[formController],
	);

	return (
		<PetFormContext.Provider value={value}>
			<formController.form.AppForm>{children}</formController.form.AppForm>
		</PetFormContext.Provider>
	);
}

export function usePetFormContext(): PetFormContextValue {
	const context = useContext(PetFormContext);
	if (!context) {
		throw new Error("usePetFormContext must be used inside <PetFormProvider>");
	}
	return context;
}
