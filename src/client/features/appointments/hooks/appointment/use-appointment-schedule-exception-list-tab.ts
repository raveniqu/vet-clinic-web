import { useCallback, useMemo } from "react";
import { useAppointmentScheduleExceptionContext } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception.context";
import type { ScheduleExceptionListItemView } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception-item.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	formatDurationMinutesLabel,
	matchesScheduleExceptionListFilters,
	SCHEDULE_EXCEPTION_TYPE_META_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-schedule-exception.helper";
import { formatThaiDateTimeLabel } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	ScheduleExceptionDateScope,
	ScheduleExceptionFilterIntent,
} from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";
import type { AppCollapsibleArchivedItem } from "#/client/shared/components/app-collapsible-archived-footer";
import { findExceptionImpactedAppointments } from "#/client/shared/helpers/appointment-slot-availability.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export function useAppointmentScheduleExceptionListTab() {
	const {
		dateScope,
		setDateScope,
		vetFilter,
		setVetFilter,
		intentFilter,
		setIntentFilter,
		resetFilters,
		highlightedExceptionId,
		openCreateTab,
	} = useAppointmentScheduleExceptionContext();
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const {
		todayIso,
		scheduleExceptions,
		appointments,
		vets,
		vetsById,
		getVetShortName,
	} = useAppointmentsBoardData();

	const vetFilterOptions = useMemo(
		() => [
			{ value: "ALL", label: "สัตวแพทย์ทุกท่าน" },
			...vets.map((vet) => ({
				value: String(vet.employeeId),
				label: vet.fullName,
			})),
		],
		[vets],
	);

	const allActiveItems = useMemo<readonly ScheduleExceptionListItemView[]>(
		() =>
			scheduleExceptions
				.filter((item) => item.status === "ACTIVE")
				.sort(
					(a, b) =>
						a.exceptionDate.localeCompare(b.exceptionDate) ||
						Date.parse(a.startAt) - Date.parse(b.startAt),
				)
				.map((item) => {
					const meta = SCHEDULE_EXCEPTION_TYPE_META_MAP[item.exceptionType];
					const vet = vetsById.get(item.veterinarianId);
					const impacted = findExceptionImpactedAppointments({
						veterinarianId: item.veterinarianId,
						exceptionDate: item.exceptionDate,
						startAtIso: item.startAt,
						endAtIso: item.endAt,
						exceptionType: item.exceptionType,
						appointments,
					});
					const durationMinutes = Math.max(
						0,
						Math.round(
							(Date.parse(item.endAt) - Date.parse(item.startAt)) / 60_000,
						),
					);
					const createdAtLabel = formatThaiDateTimeLabel(item.createdAt);
					const rawUpdatedAtLabel = formatThaiDateTimeLabel(item.updatedAt);
					const updatedAtLabel =
						item.updatedAt !== item.createdAt &&
						rawUpdatedAtLabel !== createdAtLabel
							? rawUpdatedAtLabel
							: null;
					return {
						raw: item,
						intent: meta.intent,
						typeLabel: meta.label,
						badgeTone: meta.badgeTone,
						vetShortName: getVetShortName(item.veterinarianId),
						vetFullName: vet?.fullName ?? getVetShortName(item.veterinarianId),
						dateLabel: formatThaiShortDate(item.exceptionDate),
						timeRangeLabel: formatThaiTimeRangeFromIsos(
							item.startAt,
							item.endAt,
						),
						durationLabel: formatDurationMinutesLabel(durationMinutes),
						createdAtLabel,
						updatedAtLabel,
						isToday: item.exceptionDate === todayIso,
						isSelectedDate: item.exceptionDate === selectedDateParam,
						isHighlighted: highlightedExceptionId === item.scheduleExceptionId,
						impactedAppointments: impacted,
					};
				}),
		[
			appointments,
			getVetShortName,
			highlightedExceptionId,
			scheduleExceptions,
			selectedDateParam,
			todayIso,
			vetsById,
		],
	);

	const filteredActiveItems = useMemo(
		() =>
			allActiveItems.filter((item) =>
				matchesScheduleExceptionListFilters(item.raw, {
					dateScope,
					selectedDateParam,
					vetFilter,
					intentFilter,
				}),
			),
		[allActiveItems, dateScope, intentFilter, selectedDateParam, vetFilter],
	);

	const intentBreakdown = useMemo(() => {
		let blockedCount = 0;
		let extraOpenCount = 0;
		for (const item of filteredActiveItems) {
			if (item.intent === "EXTRA_OPEN") {
				extraOpenCount += 1;
			} else {
				blockedCount += 1;
			}
		}
		return { blockedCount, extraOpenCount };
	}, [filteredActiveItems]);

	const archivedItems = useMemo<readonly AppCollapsibleArchivedItem[]>(
		() =>
			scheduleExceptions
				.filter((item) => item.status === "CANCELLED")
				.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
				.map((item) => {
					const meta = SCHEDULE_EXCEPTION_TYPE_META_MAP[item.exceptionType];
					const dateLabel = formatThaiShortDate(item.exceptionDate);
					const timeRangeLabel = formatThaiTimeRangeFromIsos(
						item.startAt,
						item.endAt,
					);
					return {
						key: item.scheduleExceptionId,
						title: meta.label,
						badges: [getVetShortName(item.veterinarianId), "ยกเลิกแล้ว"],
						description: `${dateLabel} · ${timeRangeLabel}${item.reason ? ` — ${item.reason}` : ""}`,
						meta: `บันทึกเมื่อ ${formatThaiDateTimeLabel(item.createdAt)} · ยกเลิกเมื่อ ${formatThaiDateTimeLabel(item.updatedAt)}`,
					};
				}),
		[getVetShortName, scheduleExceptions],
	);

	const handleDateScopeChange = useCallback(
		(nextValues: readonly unknown[]) => {
			const next = nextValues[0];
			if (next === "all" || next === "selectedDate") {
				setDateScope(next as ScheduleExceptionDateScope);
			}
		},
		[setDateScope],
	);

	const handleVetFilterChange = useCallback(
		(nextValue: string | null) => {
			if (!nextValue || nextValue === "ALL") {
				setVetFilter("ALL");
				return;
			}
			const parsed = Number(nextValue);
			if (Number.isFinite(parsed) && parsed > 0) {
				setVetFilter(parsed);
			}
		},
		[setVetFilter],
	);

	const handleIntentFilterChange = useCallback(
		(nextValues: readonly unknown[]) => {
			const next = nextValues[0];
			if (next === "ALL" || next === "BLOCK" || next === "EXTRA_OPEN") {
				setIntentFilter(next as ScheduleExceptionFilterIntent);
			}
		},
		[setIntentFilter],
	);

	const hasActiveFilters =
		dateScope !== "all" || vetFilter !== "ALL" || intentFilter !== "ALL";

	return {
		dateScope,
		selectedDateLabel: formatThaiShortDate(selectedDateParam),
		vetFilterValue: vetFilter === "ALL" ? "ALL" : String(vetFilter),
		vetFilterOptions,
		intentFilter,
		hasActiveFilters,
		totalActiveCount: allActiveItems.length,
		filteredActiveItems,
		blockedCount: intentBreakdown.blockedCount,
		extraOpenCount: intentBreakdown.extraOpenCount,
		archivedItems,
		handleDateScopeChange,
		handleVetFilterChange,
		handleIntentFilterChange,
		resetFilters,
		openCreateTab,
	};
}
