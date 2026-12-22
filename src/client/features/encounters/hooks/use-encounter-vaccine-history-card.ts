import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import { HISTORY_SOURCE_OPTIONS } from "#/client/shared/helpers/clinical-vaccine-display.helper";

export function useEncounterVaccineHistoryCard() {
	const { merged } = useEncounterDetailContext();
	const {
		capabilities,
		historySearch,
		setHistorySearch,
		sourceFilter,
		setSourceFilter,
		historyPage,
		setHistoryPage,
		totalHistoryPages,
		filteredHistoryCount,
		paginatedHistory,
		openOffPlanVaccineSheet,
		openAdverseReactionDialog,
	} = useEncounterTabSafetyContext();

	return {
		historySearch,
		setHistorySearch,
		sourceFilter,
		setSourceFilter,
		sourceOptions: HISTORY_SOURCE_OPTIONS,
		historyPage,
		setHistoryPage,
		totalHistoryPages,
		filteredHistoryCount,
		totalRawHistoryCount: merged.vaccineBook?.history.length ?? 0,
		paginatedHistory,
		canRecordVaccination: capabilities.canRecordVaccination,
		canReportAdverseReactionNow: capabilities.canReportAdverseReactionNow,
		isClosedCase: capabilities.isClosed,
		openOffPlanVaccineSheet,
		openAdverseReactionDialog,
	};
}
