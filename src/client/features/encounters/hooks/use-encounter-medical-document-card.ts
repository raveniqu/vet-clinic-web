import { useMemo } from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterMedicalDocumentItemContext } from "#/client/features/encounters/contexts/encounter-medical-document-item.context";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";
import { ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP } from "#/client/features/encounters/models/encounters-table.model";

export function useEncounterMedicalDocumentCard() {
	const { currentStaff } = useEncounterDetailContext();
	const { document } = useEncounterMedicalDocumentItemContext();

	return useMemo(
		() => ({
			document,
			issuedByName: currentStaff?.fullName ?? "ผู้ดูแลคลินิก",
			typeLabel: ENCOUNTER_DOCUMENT_TYPE_LABEL_MAP[document.documentType],
			issuedAtLabel: formatEncounterStartedLabel(document.issuedAt),
		}),
		[currentStaff?.fullName, document],
	);
}
