import type {
	ColumnVisibilityState,
	OnChangeFn,
	PaginationState,
	SortingState,
} from "@tanstack/react-table";
import { functionalUpdate } from "@tanstack/react-table";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import type {
	AppointmentColumnKey,
	AppointmentListQuickFilterKey,
} from "#/client/features/appointments/models/appointments.model";
import {
	APPOINTMENT_COLUMNS_STORAGE_KEY,
	APPOINTMENT_TABLE_COLUMNS,
	DEFAULT_VISIBLE_APPOINTMENT_COLUMNS,
	INACTIVE_BOOKING_STATUSES,
	LOCKED_APPOINTMENT_COLUMNS,
} from "#/client/features/appointments/models/appointments.model";
import { addDaysToIsoDate } from "#/client/features/appointments/models/appointments-calendar.helpers";
import { usePersistedColumns } from "#/client/shared/hooks/use-persisted-columns";
import type { AppointmentItemDto } from "#/shared/schemas/appointments.schema";

export type AppointmentListSortField =
	| "schedule"
	| "patient"
	| "veterinarian"
	| "status";

export interface AppointmentsListContextValue {
	visibleColumns: AppointmentColumnKey[];
	toggleColumn: (column: AppointmentColumnKey) => void;
	resetColumns: () => void;
	isDefaultColumns: boolean;
	columnVisibility: ColumnVisibilityState;
	quickFilterCounts: Record<AppointmentListQuickFilterKey, number>;
	filteredAppointments: readonly AppointmentItemDto[];
	paginatedAppointments: readonly AppointmentItemDto[];
	totalItems: number;
	totalPages: number;
	isEmptyDataset: boolean;
	hasActiveFilter: boolean;
	sorting: SortingState;
	onSortingChange: OnChangeFn<SortingState>;
	pagination: PaginationState;
	onPaginationChange: OnChangeFn<PaginationState>;
}

const AppointmentsListContext =
	createContext<AppointmentsListContextValue | null>(null);

const STATUS_FILTER_KEYS: readonly AppointmentListQuickFilterKey[] = [
	"PENDING_CONFIRMATION",
	"CONFIRMED",
	"ACTIVE_TODAY",
	"NEEDS_FOLLOW_UP_CALL",
	"SURGERY_OR_DENTAL",
];

function matchesQuickFilterKey(
	item: AppointmentItemDto,
	key: AppointmentListQuickFilterKey,
	todayIso: string,
): boolean {
	switch (key) {
		case "PENDING_CONFIRMATION":
			return item.bookingStatus === "PENDING_CONFIRMATION";
		case "CONFIRMED":
			return item.bookingStatus === "CONFIRMED";
		case "ACTIVE_TODAY":
			return (
				item.bookingStatus === "CHECKED_IN" ||
				item.bookingStatus === "IN_SERVICE" ||
				(item.appointmentDate === todayIso &&
					!INACTIVE_BOOKING_STATUSES.has(item.bookingStatus))
			);
		case "NEEDS_FOLLOW_UP_CALL":
			return (
				!INACTIVE_BOOKING_STATUSES.has(item.bookingStatus) &&
				(item.confirmationStatus === "NO_RESPONSE" ||
					item.confirmationStatus === "DECLINED" ||
					item.confirmationStatus === "PENDING")
			);
		case "SURGERY_OR_DENTAL":
			return (
				item.appointmentType === "SURGERY" || item.appointmentType === "DENTAL"
			);
		case "SHOW_INACTIVE":
			return INACTIVE_BOOKING_STATUSES.has(item.bookingStatus);
	}
}

export function AppointmentsListProvider({
	children,
}: {
	children: ReactNode;
}) {
	const {
		todayIso,
		appointments,
		listSearchQuery,
		listDatePreset,
		listCustomRange,
		listVetFilter,
		listQuickFilters,
		getVetDisplayName,
	} = useAppointmentsWorkspaceContext();

	const { visibleColumns, toggleColumn, resetColumns } =
		usePersistedColumns<AppointmentColumnKey>({
			storageKey: APPOINTMENT_COLUMNS_STORAGE_KEY,
			columns: APPOINTMENT_TABLE_COLUMNS,
			defaultVisibleColumns: DEFAULT_VISIBLE_APPOINTMENT_COLUMNS,
			lockedColumns: LOCKED_APPOINTMENT_COLUMNS,
		});

	const isDefaultColumns = useMemo(() => {
		if (visibleColumns.length !== DEFAULT_VISIBLE_APPOINTMENT_COLUMNS.length) {
			return false;
		}
		return DEFAULT_VISIBLE_APPOINTMENT_COLUMNS.every(
			(key, idx) => visibleColumns[idx] === key,
		);
	}, [visibleColumns]);

	const columnVisibility = useMemo<ColumnVisibilityState>(() => {
		const visibleSet = new Set(visibleColumns);
		const map: ColumnVisibilityState = {};
		for (const col of APPOINTMENT_TABLE_COLUMNS) {
			map[col.key] = col.locked ? true : visibleSet.has(col.key);
		}
		return map;
	}, [visibleColumns]);

	const [sorting, setSorting] = useState<SortingState>([
		{ id: "schedule", desc: false },
	]);
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: 10,
	});
	const filterSignature = `${listSearchQuery}\u0000${listDatePreset}\u0000${listCustomRange.from ?? ""}\u0000${listCustomRange.to ?? ""}\u0000${listVetFilter}\u0000${listQuickFilters.join(",")}`;
	const [prevFilterSignature, setPrevFilterSignature] =
		useState(filterSignature);
	if (prevFilterSignature !== filterSignature) {
		setPrevFilterSignature(filterSignature);
		setPagination((prev) => ({ ...prev, pageIndex: 0 }));
	}

	const dateScopedAppointments = useMemo(() => {
		const normalizedQuery = listSearchQuery.trim().toLowerCase();
		const next7End = addDaysToIsoDate(todayIso, 7);
		const next30End = addDaysToIsoDate(todayIso, 30);

		return appointments.filter((item) => {
			if (listDatePreset === "TODAY" && item.appointmentDate !== todayIso) {
				return false;
			}
			if (
				listDatePreset === "NEXT_7_DAYS" &&
				(item.appointmentDate < todayIso || item.appointmentDate > next7End)
			) {
				return false;
			}
			if (
				listDatePreset === "NEXT_30_DAYS" &&
				(item.appointmentDate < todayIso || item.appointmentDate > next30End)
			) {
				return false;
			}
			if (listDatePreset === "CUSTOM") {
				if (
					listCustomRange.from &&
					item.appointmentDate < listCustomRange.from
				) {
					return false;
				}
				if (listCustomRange.to && item.appointmentDate > listCustomRange.to) {
					return false;
				}
			}

			if (listVetFilter === "UNASSIGNED" && item.veterinarianId !== null) {
				return false;
			}
			if (
				listVetFilter !== "ALL" &&
				listVetFilter !== "UNASSIGNED" &&
				String(item.veterinarianId) !== listVetFilter
			) {
				return false;
			}

			if (normalizedQuery.length > 0) {
				const haystack = [
					item.appointmentNumber,
					item.petName,
					item.petCode,
					item.ownerName,
					item.ownerPhone,
					item.appointmentReason,
					...item.services.map((srv) => srv.serviceNameSnapshot),
				]
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(normalizedQuery)) {
					return false;
				}
			}

			return true;
		});
	}, [
		appointments,
		listCustomRange.from,
		listCustomRange.to,
		listDatePreset,
		listSearchQuery,
		listVetFilter,
		todayIso,
	]);

	const quickFilterCounts = useMemo<
		Record<AppointmentListQuickFilterKey, number>
	>(() => {
		const counts: Record<AppointmentListQuickFilterKey, number> = {
			PENDING_CONFIRMATION: 0,
			CONFIRMED: 0,
			ACTIVE_TODAY: 0,
			NEEDS_FOLLOW_UP_CALL: 0,
			SURGERY_OR_DENTAL: 0,
			SHOW_INACTIVE: 0,
		};

		for (const item of dateScopedAppointments) {
			if (matchesQuickFilterKey(item, "SHOW_INACTIVE", todayIso)) {
				counts.SHOW_INACTIVE += 1;
			}
			if (INACTIVE_BOOKING_STATUSES.has(item.bookingStatus)) {
				continue;
			}
			if (matchesQuickFilterKey(item, "PENDING_CONFIRMATION", todayIso)) {
				counts.PENDING_CONFIRMATION += 1;
			}
			if (matchesQuickFilterKey(item, "CONFIRMED", todayIso)) {
				counts.CONFIRMED += 1;
			}
			if (matchesQuickFilterKey(item, "ACTIVE_TODAY", todayIso)) {
				counts.ACTIVE_TODAY += 1;
			}
			if (matchesQuickFilterKey(item, "NEEDS_FOLLOW_UP_CALL", todayIso)) {
				counts.NEEDS_FOLLOW_UP_CALL += 1;
			}
			if (matchesQuickFilterKey(item, "SURGERY_OR_DENTAL", todayIso)) {
				counts.SURGERY_OR_DENTAL += 1;
			}
		}

		return counts;
	}, [dateScopedAppointments, todayIso]);

	const filteredAppointments = useMemo(() => {
		const includeInactive = listQuickFilters.includes("SHOW_INACTIVE");
		const activeStatusFilters = listQuickFilters.filter((key) =>
			STATUS_FILTER_KEYS.includes(key),
		);

		const list = dateScopedAppointments.filter((item) => {
			if (
				!includeInactive &&
				INACTIVE_BOOKING_STATUSES.has(item.bookingStatus)
			) {
				return false;
			}
			if (activeStatusFilters.length === 0) {
				return true;
			}
			return activeStatusFilters.some((key) =>
				matchesQuickFilterKey(item, key, todayIso),
			);
		});

		const primarySort = sorting[0] ?? { id: "schedule", desc: false };
		const direction = primarySort.desc ? -1 : 1;

		return [...list].sort((a, b) => {
			if (primarySort.id === "patient") {
				return a.petName.localeCompare(b.petName, "th") * direction;
			}
			if (primarySort.id === "veterinarian") {
				return (
					getVetDisplayName(a.veterinarianId).localeCompare(
						getVetDisplayName(b.veterinarianId),
						"th",
					) * direction
				);
			}
			if (primarySort.id === "status") {
				return a.bookingStatus.localeCompare(b.bookingStatus, "en") * direction;
			}
			return (
				(Date.parse(a.scheduledStartAt) - Date.parse(b.scheduledStartAt)) *
				direction
			);
		});
	}, [
		dateScopedAppointments,
		getVetDisplayName,
		listQuickFilters,
		sorting,
		todayIso,
	]);

	const totalItems = filteredAppointments.length;
	const totalPages = Math.max(1, Math.ceil(totalItems / pagination.pageSize));
	const safePageIndex = Math.min(pagination.pageIndex, totalPages - 1);

	const paginatedAppointments = useMemo(() => {
		const start = safePageIndex * pagination.pageSize;
		return filteredAppointments.slice(start, start + pagination.pageSize);
	}, [filteredAppointments, pagination.pageSize, safePageIndex]);

	const onSortingChange: OnChangeFn<SortingState> = useCallback((updater) => {
		setSorting((prev) => functionalUpdate(updater, prev));
		setPagination((prev) => ({ ...prev, pageIndex: 0 }));
	}, []);

	const onPaginationChange: OnChangeFn<PaginationState> = useCallback(
		(updater) => {
			setPagination((prev) => {
				const next = functionalUpdate(updater, prev);
				const pageSizeChanged = next.pageSize !== prev.pageSize;
				return {
					pageIndex: pageSizeChanged ? 0 : next.pageIndex,
					pageSize: next.pageSize,
				};
			});
		},
		[],
	);

	const hasActiveFilter =
		listSearchQuery.trim().length > 0 ||
		listDatePreset !== "NEXT_7_DAYS" ||
		listVetFilter !== "ALL" ||
		listQuickFilters.length > 0;

	const value = useMemo<AppointmentsListContextValue>(
		() => ({
			visibleColumns,
			toggleColumn,
			resetColumns,
			isDefaultColumns,
			columnVisibility,
			quickFilterCounts,
			filteredAppointments,
			paginatedAppointments,
			totalItems,
			totalPages,
			isEmptyDataset: appointments.length === 0,
			hasActiveFilter,
			sorting,
			onSortingChange,
			pagination: { ...pagination, pageIndex: safePageIndex },
			onPaginationChange,
		}),
		[
			appointments.length,
			columnVisibility,
			filteredAppointments,
			hasActiveFilter,
			isDefaultColumns,
			onPaginationChange,
			onSortingChange,
			paginatedAppointments,
			pagination,
			quickFilterCounts,
			resetColumns,
			safePageIndex,
			sorting,
			toggleColumn,
			totalItems,
			totalPages,
			visibleColumns,
		],
	);

	return (
		<AppointmentsListContext.Provider value={value}>
			{children}
		</AppointmentsListContext.Provider>
	);
}

export function useAppointmentsListContext(): AppointmentsListContextValue {
	const context = useContext(AppointmentsListContext);
	if (!context) {
		throw new Error(
			"useAppointmentsListContext must be used inside <AppointmentsListProvider>",
		);
	}
	return context;
}
