import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { isSyntheticMockPet } from "#/client/shared/helpers/mock-patient-guard.helper";
import { useEncounterRowContext } from "../contexts/encounter-row.context";
import { useEncountersOverlayContext } from "../contexts/encounters-overlay.context";
import { useEncountersScreen } from "./use-encounters-screen";

export function useEncounterRowActions() {
	const navigate = useNavigate();
	const { encounter } = useEncounterRowContext();
	const { permissions } = useEncountersScreen();
	const { requestCancelEncounter, openPrintDocuments } =
		useEncountersOverlayContext();

	const isTerminalStatus =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";
	const canOpenWorkspace = permissions.canAccessEncounterWorkspace;
	const canCancel = permissions.canCancelEncounter && !isTerminalStatus;
	const canPrint = permissions.canPrintMedicalDocuments;
	const isSyntheticPet = isSyntheticMockPet({
		petId: encounter.petId,
		petCode: encounter.petCode,
	});
	const canViewPetProfile = !isSyntheticPet;

	const openWorkspace = useCallback(() => {
		if (!canOpenWorkspace) return;
		void navigate({
			to: "/encounters/$encounterId",
			params: { encounterId: String(encounter.encounterId) },
		});
	}, [canOpenWorkspace, encounter.encounterId, navigate]);

	const openPrintSheet = useCallback(() => {
		if (!canPrint) return;
		openPrintDocuments(encounter);
	}, [canPrint, encounter, openPrintDocuments]);

	const requestCancel = useCallback(() => {
		if (!canCancel) return;
		requestCancelEncounter(encounter);
	}, [canCancel, encounter, requestCancelEncounter]);

	const openPetProfile = useCallback(() => {
		if (!canViewPetProfile) return;
		void navigate({
			to: "/pets/$petId",
			params: { petId: String(encounter.petId) },
		});
	}, [canViewPetProfile, encounter.petId, navigate]);

	return {
		encounter,
		canOpenWorkspace,
		canCancel,
		canPrint,
		canViewPetProfile,
		isReadOnlyMode: permissions.isReadOnlyMode,
		openWorkspace,
		openPrintSheet,
		requestCancel,
		openPetProfile,
	};
}
