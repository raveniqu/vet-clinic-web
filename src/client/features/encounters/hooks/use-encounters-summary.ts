import { useMemo } from "react";
import { useEncountersSummary as useEncountersSummaryQuery } from "./use-encounters";
import { useEncountersSearch } from "./use-encounters-search";

export type EncounterKpiCardKey =
	| "IN_PROGRESS"
	| "WAITING_RESULTS"
	| "READY_FOR_DISCHARGE"
	| "CLOSED_TODAY";

export type EncounterKpiCardTone = "warning" | "info" | "negative" | "success";

export interface EncounterKpiCardPresentation {
	readonly key: EncounterKpiCardKey;
	readonly title: string;
	readonly count: number;
	readonly tone: EncounterKpiCardTone;
	readonly isActive: boolean;
	readonly onToggle: () => void;
}

export function useEncountersSummary() {
	const summaryQuery = useEncountersSummaryQuery();
	const { routeSearch, toggleSingleStatusOnly, toggleClosedTodayFilter } =
		useEncountersSearch();

	const cards = useMemo<readonly EncounterKpiCardPresentation[]>(() => {
		const data = summaryQuery.data;
		const statuses = routeSearch.statuses ?? [];
		const closedTodayOnly = Boolean(routeSearch.closedTodayOnly);

		return [
			{
				key: "IN_PROGRESS",
				title: "กำลังตรวจรักษา",
				count: data?.inProgressCount ?? 0,
				tone: "warning",
				isActive:
					!closedTodayOnly &&
					statuses.length === 1 &&
					statuses[0] === "IN_PROGRESS",
				onToggle: () => toggleSingleStatusOnly("IN_PROGRESS"),
			},
			{
				key: "WAITING_RESULTS",
				title: "รอผลตรวจ",
				count: data?.waitingResultsCount ?? 0,
				tone: "info",
				isActive:
					!closedTodayOnly &&
					statuses.length === 1 &&
					statuses[0] === "WAITING_RESULTS",
				onToggle: () => toggleSingleStatusOnly("WAITING_RESULTS"),
			},
			{
				key: "READY_FOR_DISCHARGE",
				title: "รอลงนามปิดเคส",
				count: data?.readyForDischargeCount ?? 0,
				tone: "negative",
				isActive:
					!closedTodayOnly &&
					statuses.length === 1 &&
					statuses[0] === "READY_FOR_DISCHARGE",
				onToggle: () => toggleSingleStatusOnly("READY_FOR_DISCHARGE"),
			},
			{
				key: "CLOSED_TODAY",
				title: "ปิดเคสวันนี้",
				count: data?.closedTodayCount ?? 0,
				tone: "success",
				isActive: closedTodayOnly,
				onToggle: toggleClosedTodayFilter,
			},
		];
	}, [
		routeSearch.closedTodayOnly,
		routeSearch.statuses,
		summaryQuery.data,
		toggleClosedTodayFilter,
		toggleSingleStatusOnly,
	]);

	return {
		cards,
		isLoading: summaryQuery.isPending,
		isError: summaryQuery.isError,
	};
}
