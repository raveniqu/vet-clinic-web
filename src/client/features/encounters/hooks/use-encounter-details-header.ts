import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import {
	formatEncounterElapsedLabel,
	formatEncounterStartedLabel,
	formatEncounterTypeDisplayLabel,
	getEncounterStatusBadgeMeta,
} from "../helpers/encounter-detail-labels.helper";

export function useEncounterDetailsHeader() {
	const { merged, permissions, isMobile, setActiveTab } =
		useEncounterDetailContext();
	const { encounter } = merged.detail;

	const statusMeta = getEncounterStatusBadgeMeta(encounter.encounterStatus);
	const encounterTypeLabel = formatEncounterTypeDisplayLabel(
		encounter.encounterType,
	);
	const startedLabel = formatEncounterStartedLabel(encounter.startedAt);
	const elapsedLabel = formatEncounterElapsedLabel({
		startedAt: encounter.startedAt,
		closedAt: encounter.closedAt,
		encounterStatus: encounter.encounterStatus,
	});

	const hasQueue = encounter.queueNumber !== null;
	const isTerminal =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";

	return {
		encounter,
		statusMeta,
		encounterTypeLabel,
		startedLabel,
		elapsedLabel,
		hasQueue,
		isTerminal,
		isMobile,
		permissions,
		isDeceased: encounter.petStatus === "DECEASED",
		openClinicalTab: () => setActiveTab("clinical"),
	};
}
