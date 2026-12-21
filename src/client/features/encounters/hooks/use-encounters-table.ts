import type {
	ColumnVisibilityState,
	OnChangeFn,
	PaginationState,
} from "@tanstack/react-table";
import { functionalUpdate, useTable } from "@tanstack/react-table";
import {
	createElement,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from "react";
import {
	createAppColumnHelper,
	dataTableFeatures,
} from "#/client/shared/components/app-data-table";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";
import { DEFAULT_PAGE_SIZE } from "#/shared/schemas/pagination.schema";
import { EncounterStatusHeaderFilter } from "../components/dashboard/encounter-status-header-filter";
import { EncounterTypeHeaderFilter } from "../components/dashboard/encounter-type-header-filter";
import { EncounterVetHeaderFilter } from "../components/dashboard/encounter-vet-header-filter";
import { useEncountersDashboardContext } from "../contexts/encounters-dashboard.context";
import {
	formatEncounterClockLabel,
	formatEncounterElapsedLabel,
	formatEncounterStartedLabel,
} from "../helpers/encounter-time.helper";
import type { EncounterStatusBadgeTone } from "../models/encounters-table.model";
import {
	ENCOUNTER_STATUS_META_MAP,
	ENCOUNTER_TYPE_LABEL_MAP,
	formatSafetyAssessmentSummary,
	getEncounterColumnVisibilityState,
} from "../models/encounters-table.model";
import { useEncountersList } from "./use-encounters";
import { useEncountersScreen } from "./use-encounters-screen";
import { useEncountersSearch } from "./use-encounters-search";

export interface EncounterRowPresentation {
	readonly encounterNumber: string;
	readonly isEmergency: boolean;
	readonly queueBadgeLabel: string;
	readonly petName: string;
	readonly petSecondaryLabel: string;
	readonly ownerName: string;
	readonly encounterTypeLabel: string;
	readonly veterinarianName: string;
	readonly statusLabel: string;
	readonly statusBadgeTone: EncounterStatusBadgeTone;
	readonly startedLabel: string;
	readonly elapsedLabel: string;
	readonly chiefComplaintLabel: string;
	readonly safetyLabel: string;
	readonly safetyTone: "success" | "warning" | "negative" | "ghost";
	readonly closedAtLabel: string;
	readonly canOpenWorkspace: boolean;
}

const EMPTY_ENCOUNTERS: EncounterListItemDto[] = [];

const encounterColumnHelper = createAppColumnHelper<EncounterListItemDto>();

const encounterTableColumns = encounterColumnHelper.columns([
	encounterColumnHelper.accessor("encounterNumber", {
		id: "encounter",
		header: "เลขเคส & คิว/ฉุกเฉิน",
		enableSorting: false,
		enableHiding: false,
		meta: {
			headClassName: "min-w-44",
		},
	}),
	encounterColumnHelper.accessor("petName", {
		id: "petOwner",
		header: "สัตว์เลี้ยง & เจ้าของ",
		enableSorting: false,
		meta: {
			headClassName: "min-w-48",
		},
	}),
	encounterColumnHelper.accessor("encounterType", {
		id: "encounterType",
		header: () => createElement(EncounterTypeHeaderFilter),
		enableSorting: false,
		meta: {
			headClassName: "min-w-36",
		},
	}),
	encounterColumnHelper.accessor("veterinarianName", {
		id: "veterinarian",
		header: () => createElement(EncounterVetHeaderFilter),
		enableSorting: false,
		meta: {
			headClassName: "min-w-44",
		},
	}),
	encounterColumnHelper.accessor("encounterStatus", {
		id: "status",
		header: () => createElement(EncounterStatusHeaderFilter),
		enableSorting: false,
		meta: {
			headClassName: "min-w-40",
		},
	}),
	encounterColumnHelper.accessor("startedAt", {
		id: "timing",
		header: "เวลา",
		enableSorting: false,
		meta: {
			headClassName: "min-w-36",
		},
	}),
	encounterColumnHelper.accessor("chiefComplaint", {
		id: "chiefComplaint",
		header: "อาการสำคัญ (CC)",
		enableSorting: false,
		meta: {
			headClassName: "min-w-52",
		},
	}),
	encounterColumnHelper.display({
		id: "safetyAssessment",
		header: "ประเมินความปลอดภัย",
		enableSorting: false,
		meta: {
			headClassName: "min-w-40",
		},
	}),
	encounterColumnHelper.accessor("closedAt", {
		id: "closedAt",
		header: "เวลาปิดเคส",
		enableSorting: false,
		meta: {
			headClassName: "min-w-32",
		},
	}),
	encounterColumnHelper.display({
		id: "actions",
		header: "การดำเนินการ",
		enableSorting: false,
		enableHiding: false,
		meta: {
			headerSrOnly: true,
			headClassName: "w-1 text-right",
			cellClassName: "text-right",
		},
	}),
]);

export function useEncountersTable() {
	const { visibleColumns } = useEncountersDashboardContext();
	const { apiSearch, updateSearch, hasActiveFilters, clearAllFilters } =
		useEncountersSearch();
	const { permissions } = useEncountersScreen();
	const listQuery = useEncountersList(apiSearch);

	const [nowMs, setNowMs] = useState(() => Date.now());
	useEffect(() => {
		const timer = window.setInterval(() => {
			setNowMs(Date.now());
		}, 60_000);
		return () => {
			window.clearInterval(timer);
		};
	}, []);

	const encounters = listQuery.data?.data ?? EMPTY_ENCOUNTERS;
	const totalItems = listQuery.data?.totalItems ?? 0;
	const totalPages = listQuery.data?.totalPages ?? 1;

	const pagination = useMemo<PaginationState>(
		() => ({
			pageIndex: Math.max(0, (apiSearch.page ?? 1) - 1),
			pageSize: apiSearch.limit ?? DEFAULT_PAGE_SIZE,
		}),
		[apiSearch.limit, apiSearch.page],
	);

	const columnVisibility = useMemo<ColumnVisibilityState>(
		() => getEncounterColumnVisibilityState(visibleColumns),
		[visibleColumns],
	);

	const onPaginationChange: OnChangeFn<PaginationState> = useCallback(
		(updater) => {
			const next = functionalUpdate(updater, pagination);
			const isPageSizeChanged = next.pageSize !== pagination.pageSize;

			updateSearch({
				page: isPageSizeChanged ? 1 : next.pageIndex + 1,
				limit: next.pageSize,
			});
		},
		[pagination, updateSearch],
	);

	const table = useTable({
		features: dataTableFeatures,
		columns: encounterTableColumns,
		data: encounters,
		manualPagination: true,
		enableSorting: false,
		rowCount: totalItems,
		pageCount: Math.max(1, totalPages),
		autoResetPageIndex: false,
		state: {
			pagination,
			columnVisibility,
		},
		onPaginationChange,
		getRowId: (row) => String(row.encounterId),
	});

	const rowPresentationById = useMemo(() => {
		const map = new Map<number, EncounterRowPresentation>();
		for (const item of encounters) {
			const statusMeta = ENCOUNTER_STATUS_META_MAP[item.encounterStatus];
			const safety = formatSafetyAssessmentSummary({
				allergyStatus: item.allergyAssessmentStatus,
				conditionStatus: item.conditionAssessmentStatus,
			});

			map.set(item.encounterId, {
				encounterNumber: item.encounterNumber,
				isEmergency: item.isEmergency,
				queueBadgeLabel: item.queueNumber ?? "ไม่มีคิว",
				petName: item.petName,
				petSecondaryLabel: item.speciesName,
				ownerName: item.ownerName,
				encounterTypeLabel: ENCOUNTER_TYPE_LABEL_MAP[item.encounterType],
				veterinarianName: item.veterinarianName,
				statusLabel: statusMeta.label,
				statusBadgeTone: statusMeta.badgeTone,
				startedLabel: formatEncounterStartedLabel(item.startedAt),
				elapsedLabel: formatEncounterElapsedLabel({
					startedAt: item.startedAt,
					closedAt: item.closedAt,
					encounterStatus: item.encounterStatus,
					nowMs,
				}),
				chiefComplaintLabel: item.chiefComplaint?.trim() || "—",
				safetyLabel: safety.label,
				safetyTone: safety.tone,
				closedAtLabel: item.closedAt
					? formatEncounterClockLabel(item.closedAt)
					: "—",
				canOpenWorkspace: permissions.canAccessEncounterWorkspace,
			});
		}
		return map;
	}, [encounters, nowMs, permissions.canAccessEncounterWorkspace]);

	return {
		table,
		rowPresentationById,
		totalItems,
		isLoading: listQuery.isPending,
		isFetching: listQuery.isFetching,
		isError: listQuery.isError,
		hasActiveFilters,
		clearAllFilters,
		refetch: () => void listQuery.refetch(),
	};
}
