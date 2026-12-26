import { useCallback, useRef } from "react";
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
		openAdverseReactionDialog,
	} = useEncounterTabSafetyContext();

	const searchInputRef = useRef<HTMLInputElement>(null);

	const clearHistorySearch = useCallback(() => {
		setHistorySearch("");
		searchInputRef.current?.focus();
	}, [setHistorySearch]);

	return {
		searchInputRef,
		historySearch,
		setHistorySearch,
		clearHistorySearch,
		sourceFilter,
		setSourceFilter,
		sourceOptions: HISTORY_SOURCE_OPTIONS,
		historyPage,
		setHistoryPage,
		totalHistoryPages,
		filteredHistoryCount,
		totalRawHistoryCount: merged.vaccineBook?.history.length ?? 0,
		paginatedHistory,
		canReportAdverseReactionNow: capabilities.canReportAdverseReactionNow,
		isClosedCase: capabilities.isClosed,
		openAdverseReactionDialog,
	};
}
