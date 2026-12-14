import { useStore } from "@tanstack/react-form";
import { useCallback } from "react";
import { extractFormErrorMessage } from "#/client/shared/components/app-form";
import { useEmergencyRegistrationContext } from "../contexts/emergency-registration.context";

export function useEmergencyRegistrationDialog() {
	const {
		isQueueMode,
		open,
		isPending,
		form,
		speciesQuickPick,
		dogSpeciesAvailable,
		catSpeciesAvailable,
		isLoadingSpecies,
		isLoadSpeciesError,
		otherSpeciesOptions,
		handleOpenChange,
		closeModal,
		handlePhoneInputChange,
		selectSpeciesQuickPick,
		retryLoadSpecies,
	} = useEmergencyRegistrationContext();

	const phoneNumberValue = useStore(
		form.store,
		(state) => state.values.phoneNumber,
	);
	const verbalPrivacyAccepted = useStore(
		form.store,
		(state) => state.values.verbalPrivacyAccepted,
	);
	const speciesError = useStore(form.store, (state) =>
		extractFormErrorMessage(state.fieldMeta.petSpeciesId?.errors?.[0]),
	);

	const handleVerbalPrivacyChange = useCallback(
		(checked: boolean) => {
			form.setFieldValue("verbalPrivacyAccepted", checked === true);
		},
		[form],
	);

	return {
		isQueueMode,
		open,
		isPending,
		form,
		phoneNumberValue,
		verbalPrivacyAccepted,
		speciesQuickPick,
		dogSpeciesAvailable,
		catSpeciesAvailable,
		isLoadingSpecies,
		isLoadSpeciesError,
		otherSpeciesOptions,
		speciesError,
		handleOpenChange,
		closeModal,
		handlePhoneInputChange,
		handleVerbalPrivacyChange,
		selectSpeciesQuickPick,
		retryLoadSpecies,
	};
}
