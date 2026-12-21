import { useEffect, useMemo, useState } from "react";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";
import { useEncounterRowContext } from "../contexts/encounter-row.context";
import {
	formatEncounterClockLabel,
	formatEncounterElapsedLabel,
	formatEncounterStartedLabel,
} from "../helpers/encounter-time.helper";
import type { EncounterStatusBadgeTone } from "../models/encounters-table.model";
import {
	ENCOUNTER_STATUS_META_MAP,
	ENCOUNTER_TYPE_LABEL_MAP,
} from "../models/encounters-table.model";
import { useEncountersInfinite } from "./use-encounters";
import { useEncountersScreen } from "./use-encounters-screen";
import { useEncountersSearch } from "./use-encounters-search";

export interface EncounterMobileCardPresentation {
	readonly encounterId: number;
	readonly encounterNumber: string;
	readonly isEmergency: boolean;
	readonly queueBadgeLabel: string;
	readonly statusLabel: string;
	readonly statusBadgeTone: EncounterStatusBadgeTone;
	readonly petSummaryLabel: string;
	readonly petCode: string;
	readonly ownerName: string;
	readonly encounterTypeLabel: string;
	readonly veterinarianName: string;
	readonly startedLabel: string;
	readonly elapsedLabel: string;
	readonly closedAtLabel: string;
	readonly chiefComplaintLabel: string | null;
	readonly canOpenWorkspace: boolean;
	readonly encounter: EncounterListItemDto;
}

function buildEncounterCardPresentation(params: {
	item: EncounterListItemDto;
	canOpenWorkspace: boolean;
	nowMs?: number;
}): EncounterMobileCardPresentation {
	const { item, canOpenWorkspace, nowMs } = params;
	const statusMeta = ENCOUNTER_STATUS_META_MAP[item.encounterStatus];
	return {
		encounterId: item.encounterId,
		encounterNumber: item.encounterNumber,
		isEmergency: item.isEmergency,
		queueBadgeLabel: item.queueNumber ?? "ไม่มีคิว",
		statusLabel: statusMeta.label,
		statusBadgeTone: statusMeta.badgeTone,
		petSummaryLabel: `${item.petName} (${item.speciesName})`,
		petCode: item.petCode,
		ownerName: item.ownerName,
		encounterTypeLabel: ENCOUNTER_TYPE_LABEL_MAP[item.encounterType],
		veterinarianName: item.veterinarianName,
		startedLabel: formatEncounterStartedLabel(item.startedAt),
		elapsedLabel: formatEncounterElapsedLabel({
			startedAt: item.startedAt,
			closedAt: item.closedAt,
			encounterStatus: item.encounterStatus,
			nowMs,
		}),
		closedAtLabel: item.closedAt
			? formatEncounterClockLabel(item.closedAt)
			: "—",
		chiefComplaintLabel: item.chiefComplaint?.trim() || null,
		canOpenWorkspace,
		encounter: item,
	};
}

export function useEncountersMobile() {
	const { apiSearch, hasActiveFilters, clearAllFilters } =
		useEncountersSearch();
	const { permissions } = useEncountersScreen();

	const infiniteParams = useMemo(
		() => ({
			limit: apiSearch.limit,
			search: apiSearch.search,
			statuses: apiSearch.statuses,
			encounterTypes: apiSearch.encounterTypes,
			vetIds: apiSearch.vetIds,
			closedTodayOnly: apiSearch.closedTodayOnly,
		}),
		[
			apiSearch.closedTodayOnly,
			apiSearch.encounterTypes,
			apiSearch.limit,
			apiSearch.search,
			apiSearch.statuses,
			apiSearch.vetIds,
		],
	);

	const infiniteQuery = useEncountersInfinite(infiniteParams);

	const [nowMs, setNowMs] = useState(() => Date.now());
	useEffect(() => {
		const timer = window.setInterval(() => {
			setNowMs(Date.now());
		}, 60_000);
		return () => {
			window.clearInterval(timer);
		};
	}, []);

	const cards = useMemo<readonly EncounterMobileCardPresentation[]>(
		() =>
			infiniteQuery.items.map((item) =>
				buildEncounterCardPresentation({
					item,
					canOpenWorkspace: permissions.canAccessEncounterWorkspace,
					nowMs,
				}),
			),
		[infiniteQuery.items, nowMs, permissions.canAccessEncounterWorkspace],
	);

	const totalItems = infiniteQuery.data?.pages[0]?.totalItems ?? 0;

	return {
		cards,
		totalItems,
		isLoading: infiniteQuery.isPending,
		isError: infiniteQuery.isError,
		hasNextPage: infiniteQuery.hasNextPage,
		isFetchingNextPage: infiniteQuery.isFetchingNextPage,
		fetchNextPage: () => void infiniteQuery.fetchNextPage(),
		refetch: () => void infiniteQuery.refetch(),
		hasActiveFilters,
		clearAllFilters,
	};
}

export function useEncounterCardItem(): EncounterMobileCardPresentation {
	const { encounter } = useEncounterRowContext();
	const { permissions } = useEncountersScreen();

	return useMemo(
		() =>
			buildEncounterCardPresentation({
				item: encounter,
				canOpenWorkspace: permissions.canAccessEncounterWorkspace,
			}),
		[encounter, permissions.canAccessEncounterWorkspace],
	);
}
