import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";
import { useAppointmentsListContext } from "#/client/features/appointments/contexts/appointments-list.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import type {
	AppointmentListQuickFilterKey,
	ListDatePreset,
} from "#/client/features/appointments/models/appointments.model";
import { APPOINTMENT_TABLE_COLUMNS } from "#/client/features/appointments/models/appointments.model";
import {
	formatDateToIsoDate,
	parseIsoDateToUtcNoon,
} from "#/client/features/appointments/models/appointments-calendar.helpers";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export interface ListDatePresetOption {
	value: ListDatePreset;
	label: string;
}

const LIST_DATE_PRESETS: readonly ListDatePresetOption[] = [
	{ value: "TODAY", label: "วันนี้" },
	{ value: "NEXT_7_DAYS", label: "7 วันข้างหน้า" },
	{ value: "NEXT_30_DAYS", label: "30 วันข้างหน้า" },
	{ value: "ALL", label: "ทั้งหมด" },
	{ value: "CUSTOM", label: "กำหนดเอง" },
];

export interface QuickFilterOptionItem {
	key: AppointmentListQuickFilterKey;
	label: string;
	count: number;
}

export function useAppointmentsListToolbar() {
	const isMobile = useIsMobile();
	const {
		vets,
		listSearchQuery,
		setListSearchQuery,
		listDatePreset,
		setListDatePreset,
		listCustomRange,
		setListCustomRange,
		listVetFilter,
		setListVetFilter,
		listQuickFilters,
		setListQuickFilters,
		clearAllListFilters,
	} = useAppointmentsWorkspaceContext();
	const {
		visibleColumns,
		toggleColumn,
		resetColumns,
		isDefaultColumns,
		quickFilterCounts,
		totalItems,
		hasActiveFilter,
	} = useAppointmentsListContext();

	const inputRef = useRef<HTMLInputElement | null>(null);
	const [isCustomRangeOpen, setIsCustomRangeOpen] = useState(false);

	const handleSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setListSearchQuery(event.target.value);
		},
		[setListSearchQuery],
	);

	const clearSearch = useCallback(() => {
		setListSearchQuery("");
		inputRef.current?.focus();
	}, [setListSearchQuery]);

	const handleDatePresetChange = useCallback(
		(values: string[]) => {
			const next = values[0];
			if (
				next === "TODAY" ||
				next === "NEXT_7_DAYS" ||
				next === "NEXT_30_DAYS" ||
				next === "ALL" ||
				next === "CUSTOM"
			) {
				setListDatePreset(next);
				if (next === "CUSTOM") {
					setIsCustomRangeOpen(true);
				}
			}
		},
		[setListDatePreset],
	);

	const selectedDateRange = useMemo<DateRange | undefined>(() => {
		if (!listCustomRange.from) return undefined;
		return {
			from: parseIsoDateToUtcNoon(listCustomRange.from),
			to: listCustomRange.to
				? parseIsoDateToUtcNoon(listCustomRange.to)
				: undefined,
		};
	}, [listCustomRange.from, listCustomRange.to]);

	const handleCustomRangeSelect = useCallback(
		(range: DateRange | undefined) => {
			setListCustomRange({
				from: range?.from ? formatDateToIsoDate(range.from) : null,
				to: range?.to ? formatDateToIsoDate(range.to) : null,
			});
			setListDatePreset("CUSTOM");
		},
		[setListCustomRange, setListDatePreset],
	);

	const customRangeSummary = useMemo(() => {
		if (!listCustomRange.from) return "เลือกช่วงวันที่";
		if (!listCustomRange.to || listCustomRange.from === listCustomRange.to) {
			return formatThaiShortDate(listCustomRange.from);
		}
		return `${formatThaiShortDate(listCustomRange.from)} – ${formatThaiShortDate(listCustomRange.to)}`;
	}, [listCustomRange.from, listCustomRange.to]);

	const vetFilterOptions = useMemo(
		() => [
			{ value: "ALL", label: "สัตวแพทย์ทุกท่าน" },
			{ value: "UNASSIGNED", label: "ยังไม่ระบุสัตวแพทย์" },
			...vets.map((vet) => ({
				value: String(vet.employeeId),
				label: vet.fullName,
			})),
		],
		[vets],
	);

	const handleVetFilterChange = useCallback(
		(nextValue: string | null) => {
			if (nextValue) {
				setListVetFilter(nextValue);
			}
		},
		[setListVetFilter],
	);

	const quickFilterItems = useMemo<readonly QuickFilterOptionItem[]>(
		() => [
			{
				key: "PENDING_CONFIRMATION",
				label: "รอยืนยันนัด",
				count: quickFilterCounts.PENDING_CONFIRMATION,
			},
			{
				key: "CONFIRMED",
				label: "ยืนยันแล้ว",
				count: quickFilterCounts.CONFIRMED,
			},
			{
				key: "ACTIVE_TODAY",
				label: "มาถึง / คิววันนี้",
				count: quickFilterCounts.ACTIVE_TODAY,
			},
			{
				key: "NEEDS_FOLLOW_UP_CALL",
				label: "รอโทรยืนยัน / ติดต่อไม่ได้",
				count: quickFilterCounts.NEEDS_FOLLOW_UP_CALL,
			},
			{
				key: "SURGERY_OR_DENTAL",
				label: "ผ่าตัด / ทันตกรรม",
				count: quickFilterCounts.SURGERY_OR_DENTAL,
			},
			{
				key: "SHOW_INACTIVE",
				label: "รวมเสร็จสิ้น/ยกเลิก",
				count: quickFilterCounts.SHOW_INACTIVE,
			},
		],
		[quickFilterCounts],
	);

	const handleQuickFiltersChange = useCallback(
		(values: string[]) => {
			setListQuickFilters(values as AppointmentListQuickFilterKey[]);
		},
		[setListQuickFilters],
	);

	const columns = useMemo(
		() =>
			APPOINTMENT_TABLE_COLUMNS.map((col) => ({
				...col,
				checked: visibleColumns.includes(col.key),
			})),
		[visibleColumns],
	);

	return {
		isDesktop: !isMobile,
		inputRef,
		searchQuery: listSearchQuery,
		hasSearchTerm: listSearchQuery.length > 0,
		handleSearchChange,
		clearSearch,
		datePresets: LIST_DATE_PRESETS,
		listDatePreset,
		handleDatePresetChange,
		isCustomRangeOpen,
		setIsCustomRangeOpen,
		selectedDateRange,
		handleCustomRangeSelect,
		customRangeSummary,
		vetFilterOptions,
		listVetFilter,
		handleVetFilterChange,
		quickFilterItems,
		listQuickFilters,
		handleQuickFiltersChange,
		clearAllListFilters,
		hasActiveFilter,
		totalItems,
		columns,
		visibleColumnsCount: visibleColumns.length,
		isDefaultColumns,
		toggleColumn,
		resetColumns,
	};
}
