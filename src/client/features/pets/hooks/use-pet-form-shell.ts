import type { FormEvent } from "react";
import { useCallback } from "react";
import { usePetFormContext } from "../contexts/pet-form.context";

export function usePetFormShell() {
	const {
		formRef,
		isEdit,
		petCode,
		isOpen,
		isLoadingPet,
		isLoadPetError,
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
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			if (!isEdit && currentStep < 2) {
				nextStep();
				return;
			}

			void submitForm();
		},
		[isEdit, currentStep, nextStep, submitForm],
	);

	return {
		formRef,
		isEdit,
		petCode,
		isOpen,
		isLoadingPet,
		isLoadPetError,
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
