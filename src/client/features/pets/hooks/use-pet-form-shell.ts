import type { SubmitEvent } from "react";
import { useCallback } from "react";
import { usePetFormContext } from "../contexts/pet-form.context";

export function usePetFormShell() {
	const {
		formRef,
		isEdit,
		editingPetId,
		petCode,
		isLockedDeceasedEdit,
		isOpen,
		isLoadingPet,
		isLoadPetError,
		conflictBanner,
		currentStep,
		isSubmitting,
		handleOwnerCreated,
		openCreate,
		setIsOpen,
		nextStep,
		prevStep,
		goToStep,
		submitForm,
		retryLoadPet,
	} = usePetFormContext();

	const handleFormSubmit = useCallback(
		(event: SubmitEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			if (isLockedDeceasedEdit) {
				return;
			}

			if (!isEdit && currentStep < 2) {
				nextStep();
				return;
			}

			void submitForm();
		},
		[isEdit, isLockedDeceasedEdit, currentStep, nextStep, submitForm],
	);

	return {
		formRef,
		isEdit,
		editingPetId,
		petCode,
		isLockedDeceasedEdit,
		isOpen,
		isLoadingPet,
		isLoadPetError,
		conflictBanner,
		currentStep,
		isSubmitting,
		handleOwnerCreated,
		openCreate,
		setIsOpen,
		nextStep,
		prevStep,
		goToStep,
		submitForm,
		retryLoadPet,
		handleFormSubmit,
	};
}
