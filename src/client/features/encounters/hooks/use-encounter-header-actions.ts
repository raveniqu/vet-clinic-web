import { useNavigate } from "@tanstack/react-router";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { useEncounterDetailOverlayContext } from "../contexts/encounter-detail-overlay.context";
import { useEncounterSharedOverlayContext } from "../contexts/encounter-shared-overlay.context";
import { getEncounterPrimaryCtaMeta } from "../helpers/encounter-detail-labels.helper";

export function useEncounterHeaderActions() {
	const navigate = useNavigate();
	const {
		merged,
		permissions,
		isMobile,
		setActiveTab,
		transitionStatus,
		isTransitioningStatus,
	} = useEncounterDetailContext();
	const { openCloseSummary, openAdaptivePivot, openMarkDeceased } =
		useEncounterDetailOverlayContext();
	const { requestCancelEncounter, openPrintDocuments } =
		useEncounterSharedOverlayContext();

	const { encounter } = merged.detail;
	const status = encounter.encounterStatus;
	const primaryMeta = getEncounterPrimaryCtaMeta(status);

	const isTerminal = status === "CLOSED" || status === "CANCELLED";
	const showHoldResults =
		permissions.canTransitionEncounterStatus &&
		(status === "IN_PROGRESS" || status === "READY_FOR_DISCHARGE");
	const showReadyDischarge =
		permissions.canTransitionEncounterStatus &&
		(status === "IN_PROGRESS" || status === "WAITING_RESULTS");

	const canTriggerPrimary =
		primaryMeta === null
			? false
			: primaryMeta.kind === "pos"
				? true
				: primaryMeta.kind === "close"
					? permissions.canCloseEncounter
					: permissions.canTransitionEncounterStatus;

	const handlePrimaryAction = async () => {
		if (!primaryMeta || !canTriggerPrimary) return;
		if (primaryMeta.kind === "close") {
			openCloseSummary();
			return;
		}
		if (primaryMeta.kind === "transition" && primaryMeta.targetStatus) {
			await transitionStatus({
				encounterId: encounter.encounterId,
				targetStatus: primaryMeta.targetStatus,
			});
			return;
		}
		if (primaryMeta.kind === "pos") {
			void navigate({ to: "/pos" });
		}
	};

	const handleHoldResults = async () => {
		if (!showHoldResults || isTransitioningStatus) return;
		await transitionStatus({
			encounterId: encounter.encounterId,
			targetStatus: "WAITING_RESULTS",
		});
	};

	const handleSendReadyDischarge = async () => {
		if (!showReadyDischarge || isTransitioningStatus) return;
		await transitionStatus({
			encounterId: encounter.encounterId,
			targetStatus: "READY_FOR_DISCHARGE",
		});
	};

	const handleOpenPrintDocuments = () => {
		if (!permissions.canPrintMedicalDocuments) return;
		openPrintDocuments(encounter);
	};

	const handleOpenAdaptivePivot = () => {
		if (!permissions.canPivotEncounterType || isTerminal) return;
		openAdaptivePivot();
	};

	const handleRequestCancel = () => {
		if (!permissions.canCancelEncounter || isTerminal) return;
		requestCancelEncounter(encounter);
	};

	const showAddAmendmentShortcut =
		status === "CLOSED" && permissions.canCreateClinicalAmendments;

	const handleJumpToAmendments = () => {
		if (!showAddAmendmentShortcut) return;
		setActiveTab("documents-amendments", undefined, "documents");
	};

	const handleOpenMarkDeceased = () => {
		if (
			!permissions.canMarkPetDeceased ||
			isTerminal ||
			encounter.petStatus === "DECEASED"
		) {
			return;
		}
		openMarkDeceased();
	};

	const handleGoPetProfile = () => {
		if (!merged.canNavigatePetProfile) return;
		void navigate({
			to: "/pets/$petId",
			params: { petId: String(encounter.petId) },
		});
	};

	const handleGoOwnerProfile = () => {
		if (!merged.canNavigateOwnerProfile) return;
		void navigate({
			to: "/owners/$ownerId",
			params: { ownerId: String(encounter.ownerId) },
		});
	};

	const secondaryActionSize: "icon-sm" | "default" = isMobile
		? "icon-sm"
		: "default";

	return {
		encounter,
		isMobile,
		secondaryActionSize,
		isTransitioningStatus,
		primaryMeta,
		canTriggerPrimary,
		handlePrimaryAction,
		showHoldResults,
		handleHoldResults,
		showReadyDischarge,
		handleSendReadyDischarge,
		canPrint: permissions.canPrintMedicalDocuments,
		handleOpenPrintDocuments,
		showAddAmendmentShortcut,
		handleJumpToAmendments,
		canPivotType: permissions.canPivotEncounterType && !isTerminal,
		handleOpenAdaptivePivot,
		canCancelEncounter: permissions.canCancelEncounter && !isTerminal,
		handleRequestCancel,
		canMarkDeceased:
			permissions.canMarkPetDeceased &&
			!isTerminal &&
			encounter.petStatus !== "DECEASED",
		handleOpenMarkDeceased,
		canNavigatePetProfile: merged.canNavigatePetProfile,
		handleGoPetProfile,
		canNavigateOwnerProfile: merged.canNavigateOwnerProfile,
		handleGoOwnerProfile,
	};
}
