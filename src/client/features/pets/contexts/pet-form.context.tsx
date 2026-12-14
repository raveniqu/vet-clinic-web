import type { Context, ReactNode, RefObject } from "react";
import { createContext, useContext, useMemo } from "react";
import type {
	MultiStepFormApi,
	WizardStepNumber,
} from "#/client/shared/hooks/use-multi-step-form";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetCreatedPayload,
	PetCreateOpenOptions,
	PetLockedOwnerOption,
	PetUpdatedPayload,
} from "../hooks/use-pet-form";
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
	form: MultiStepFormApi<PetFormValues>;
	formRef: RefObject<HTMLFormElement | null>;
	isEdit: boolean;
	editingPetId: number | null;
	petCode: string | null;
	isLockedDeceasedEdit: boolean;
	initialOwnerId: number | null;
	initialSpeciesId: number | null;
	initialSpeciesCode: string | null;
	isOpen: boolean;
	isLoadingPet: boolean;
	isLoadPetError: boolean;
	conflictBanner: string | null;
	currentStep: WizardStepNumber;
	isSubmitting: boolean;
	isOwnerLocked: boolean;
	selectedOwnerSummary: SelectedOwnerSummary | null;
	selectedOwnerDetail: PetOwnerSnapshot | null;
	availableOwners?: readonly OwnerListItem[];
	customSpecies: PetSpeciesOption[];
	customBreeds: PetBreedOption[];
	isNewOwnerModalOpen: boolean;
	setSelectedOwnerSummary: (summary: SelectedOwnerSummary | null) => void;
	setSelectedOwnerDetail: (detail: PetOwnerSnapshot | null) => void;
	setIsNewOwnerModalOpen: (open: boolean) => void;
	requestCreateOwner: () => void;
	registerCustomSpecies: (species: PetSpeciesOption) => void;
	registerCustomBreed: (breed: PetBreedOption) => void;
	openCreate: (options?: PetCreateOpenOptions) => void;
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

const PetFormContext: Context<PetFormContextValue | null> =
	(import.meta.hot?.data.petFormContext as
		| Context<PetFormContextValue | null>
		| undefined) ?? createContext<PetFormContextValue | null>(null);

if (import.meta.hot) {
	import.meta.hot.data.petFormContext = PetFormContext;
}

export interface PetFormProviderProps {
	children: ReactNode;
	editablePet?: PetEditableRecord | null;
	onPetUpdated?: (payload: PetUpdatedPayload) => void;
	onPetCreated?: (payload: PetCreatedPayload) => void;
	availableOwners?: readonly OwnerListItem[];
	onRequestCreateOwner?: () => void;
	lockedOwner?: PetLockedOwnerOption | null;
}

export function PetFormProvider({
	children,
	editablePet,
	onPetUpdated,
	onPetCreated,
	availableOwners,
	onRequestCreateOwner,
	lockedOwner,
}: PetFormProviderProps) {
	const formController = usePetForm({
		editablePet,
		onPetUpdated,
		onPetCreated,
		availableOwners,
		onRequestCreateOwner,
		lockedOwner,
	});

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
