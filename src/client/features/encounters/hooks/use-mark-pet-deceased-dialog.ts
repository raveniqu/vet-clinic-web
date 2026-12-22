import { useState } from "react";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { useEncounterDetailOverlayContext } from "../contexts/encounter-detail-overlay.context";

export function useMarkPetDeceasedDialog() {
	const { merged, markPetDeceased, isMarkingPetDeceased } =
		useEncounterDetailContext();
	const { markDeceasedOpen, setMarkDeceasedOpen } =
		useEncounterDetailOverlayContext();
	const { encounter } = merged.detail;

	const [reason, setReason] = useState("");

	const handleOpenChange = (open: boolean) => {
		if (!open && isMarkingPetDeceased) return;
		if (!open) {
			setReason("");
		}
		setMarkDeceasedOpen(open);
	};

	const confirmMarkDeceased = async () => {
		if (isMarkingPetDeceased) return;
		await markPetDeceased({
			encounterId: encounter.encounterId,
			petId: encounter.petId,
			petCode: encounter.petCode,
			reason: reason.trim() || undefined,
		});
		setMarkDeceasedOpen(false);
		setReason("");
	};

	return {
		open: markDeceasedOpen,
		onOpenChange: handleOpenChange,
		encounter,
		isSyntheticPet: merged.isSyntheticPet,
		reason,
		setReason,
		confirmMarkDeceased,
		isPending: isMarkingPetDeceased,
	};
}
