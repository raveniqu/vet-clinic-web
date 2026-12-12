import { useCallback, useMemo } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import {
	getEntryTypeLabel,
	getPriorityLabel,
	getQueueStatusLabel,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	formatPetSexLabel,
	getPetTemperamentMeta,
} from "#/client/shared/helpers/pet-display.helper";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function useQueueDetailHeader() {
	const { selectedEntry, mode } = useQueueDetailContext();
	const { isCopied, copyValue } = useClipboardCopy<"phone">();

	const handleCopyPhone = useCallback(() => {
		if (!selectedEntry?.ownerPhone) return;
		void copyValue("phone", selectedEntry.ownerPhone);
	}, [copyValue, selectedEntry?.ownerPhone]);

	const petIdentity = useMemo(() => {
		if (!selectedEntry) return null;
		const { petDemographics } = selectedEntry;
		const parts = [
			selectedEntry.speciesName,
			selectedEntry.breedName,
			`เพศ${formatPetSexLabel(petDemographics.sex)}`,
			petDemographics.ageLabel,
		];
		if (petDemographics.initialWeightKg !== null) {
			parts.push(`${petDemographics.initialWeightKg} กก.`);
		}

		return {
			petName: selectedEntry.petName,
			petCode: selectedEntry.petCode,
			speciesGroup: selectedEntry.speciesGroup,
			demographicsSummary: parts.join(" · "),
			temperament: getPetTemperamentMeta(petDemographics.temperament),
			isPendingProfileCompletion:
				selectedEntry.registrationCompleteness === "EMERGENCY_MINIMAL",
		};
	}, [selectedEntry]);

	if (!selectedEntry || !petIdentity) {
		return {
			hasEntry: false as const,
			queueNumber: "",
			queueStatus: "WAITING" as const,
			statusLabel: "",
			priorityLevel: "NORMAL" as const,
			priorityLabel: "",
			entryType: "WALK_IN" as const,
			entryTypeLabel: "",
			isEditMode: false,
			ownerName: "",
			ownerCode: "",
			hasValidPhone: false,
			formattedPhone: "",
			isPhoneCopied: false,
			petIdentity: null,
			handleCopyPhone,
		};
	}

	return {
		hasEntry: true as const,
		queueNumber: selectedEntry.queueNumber,
		queueStatus: selectedEntry.queueStatus,
		statusLabel: getQueueStatusLabel(selectedEntry.queueStatus),
		priorityLevel: selectedEntry.priorityLevel,
		priorityLabel: getPriorityLabel(selectedEntry.priorityLevel),
		entryType: selectedEntry.entryType,
		entryTypeLabel: getEntryTypeLabel(selectedEntry.entryType),
		isEditMode: mode === "EDIT",
		ownerName: selectedEntry.ownerName,
		ownerCode: selectedEntry.ownerCode,
		hasValidPhone: selectedEntry.ownerPhone.trim().length > 0,
		formattedPhone: formatPhoneNumber(selectedEntry.ownerPhone),
		isPhoneCopied: isCopied("phone"),
		petIdentity,
		handleCopyPhone,
	};
}
