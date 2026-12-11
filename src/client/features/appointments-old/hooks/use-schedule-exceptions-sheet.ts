import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { getScheduleExceptionTypeLabel } from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import {
	buildTimeSlotMinutes,
	CALENDAR_END_MINUTE,
	CALENDAR_START_MINUTE,
	formatThaiTimeRangeFromIsos,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { findExceptionImpactedAppointments } from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	buildBangkokIsoDateTime,
	formatDateToIsoDate,
	formatMinutesToHhMm,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { ScheduleExceptionTypeDto } from "#/shared/schemas/appointments-old.schema";

const EXCEPTION_TYPES: readonly ScheduleExceptionTypeDto[] = [
	"SURGERY_BLOCK",
	"EMERGENCY_BUFFER",
	"BREAK",
	"NO_BOOKING_SLOT",
	"EXTRA_OPEN_SLOT",
];

export function useScheduleExceptionsSheet() {
	const {
		selectedDate,
		vets,
		scheduleExceptions,
		appointments,
		getVetDisplayName,
		getVetShortName,
		createScheduleException,
		cancelScheduleException,
	} = useAppointmentsWorkspaceContext();
	const { activeOverlay, closeActiveOverlay, openDetailSheet } =
		useAppointmentsOverlaysContext();

	const isOpen = activeOverlay?.kind === "EXCEPTIONS";

	const [veterinarianId, setVeterinarianId] = useState<number>(1);
	const [exceptionType, setExceptionType] =
		useState<ScheduleExceptionTypeDto>("SURGERY_BLOCK");
	const [exceptionDate, setExceptionDate] = useState(selectedDate);
	const [startMinuteOfDay, setStartMinuteOfDay] = useState(12 * 60);
	const [endMinuteOfDay, setEndMinuteOfDay] = useState(13 * 60);
	const [reason, setReason] = useState("");
	const [formError, setFormError] = useState<string | null>(null);
	const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);

	useEffect(() => {
		if (activeOverlay?.kind !== "EXCEPTIONS") return;
		const defaultVet = activeOverlay.prefillVetId ?? vets[0]?.employeeId ?? 1;
		const defaultStart = activeOverlay.prefillStartMinute ?? 12 * 60;
		setVeterinarianId(defaultVet);
		setExceptionDate(activeOverlay.prefillDate ?? selectedDate);
		setStartMinuteOfDay(defaultStart);
		setEndMinuteOfDay(Math.min(CALENDAR_END_MINUTE, defaultStart + 60));
		setExceptionType("SURGERY_BLOCK");
		setReason("");
		setFormError(null);
	}, [activeOverlay, selectedDate, vets]);

	const activeExceptions = useMemo(
		() =>
			scheduleExceptions
				.filter((item) => item.status === "ACTIVE")
				.sort(
					(a, b) =>
						a.exceptionDate.localeCompare(b.exceptionDate) ||
						Date.parse(a.startAt) - Date.parse(b.startAt),
				)
				.map((exc) => ({
					...exc,
					vetDisplayName: getVetDisplayName(exc.veterinarianId),
					vetShortName: getVetShortName(exc.veterinarianId),
					typeLabel: getScheduleExceptionTypeLabel(exc.exceptionType),
					dateLabel: formatThaiShortDate(exc.exceptionDate),
					timeRangeLabel: formatThaiTimeRangeFromIsos(exc.startAt, exc.endAt),
					impactedCount: findExceptionImpactedAppointments({
						veterinarianId: exc.veterinarianId,
						exceptionDate: exc.exceptionDate,
						startAtIso: exc.startAt,
						endAtIso: exc.endAt,
						exceptionType: exc.exceptionType,
						appointments,
					}).length,
				})),
		[appointments, getVetDisplayName, getVetShortName, scheduleExceptions],
	);

	const impactedAppointments = useMemo(() => {
		if (endMinuteOfDay <= startMinuteOfDay) return [];
		return findExceptionImpactedAppointments({
			veterinarianId,
			exceptionDate,
			startAtIso: buildBangkokIsoDateTime(exceptionDate, startMinuteOfDay),
			endAtIso: buildBangkokIsoDateTime(exceptionDate, endMinuteOfDay),
			exceptionType,
			appointments,
		});
	}, [
		appointments,
		endMinuteOfDay,
		exceptionDate,
		exceptionType,
		startMinuteOfDay,
		veterinarianId,
	]);

	const vetOptions = useMemo(
		() =>
			vets.map((vet) => ({
				value: String(vet.employeeId),
				label: vet.fullName,
			})),
		[vets],
	);

	const exceptionTypeOptions = useMemo(
		() =>
			EXCEPTION_TYPES.map((type) => ({
				value: type,
				label: getScheduleExceptionTypeLabel(type),
			})),
		[],
	);

	const timeOptions = useMemo(
		() =>
			buildTimeSlotMinutes(CALENDAR_START_MINUTE, CALENDAR_END_MINUTE, 15).map(
				(min) => ({
					value: String(min),
					label: `${formatMinutesToHhMm(min)} น.`,
				}),
			),
		[],
	);

	const handleSubmit = useCallback(async () => {
		if (endMinuteOfDay <= startMinuteOfDay) {
			setFormError("เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น");
			return;
		}
		setFormError(null);
		const ok = await createScheduleException({
			veterinarianId,
			exceptionType,
			exceptionDate,
			startAt: buildBangkokIsoDateTime(exceptionDate, startMinuteOfDay),
			endAt: buildBangkokIsoDateTime(exceptionDate, endMinuteOfDay),
			reason: reason.trim() || null,
		});
		if (ok) {
			setReason("");
		}
	}, [
		createScheduleException,
		endMinuteOfDay,
		exceptionDate,
		exceptionType,
		reason,
		startMinuteOfDay,
		veterinarianId,
	]);

	return {
		isOpen,
		closeSheet: closeActiveOverlay,
		vetOptions,
		veterinarianId,
		setVeterinarianId: (val: string | null) => {
			if (val) setVeterinarianId(Number(val));
		},
		exceptionTypeOptions,
		exceptionType,
		setExceptionType: (val: string | null) => {
			if (val) setExceptionType(val as ScheduleExceptionTypeDto);
		},
		exceptionDate,
		exceptionDateObj: parseIsoDateToUtcNoon(exceptionDate),
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		handleDateSelect: (date: Date | undefined) => {
			if (!date) return;
			setExceptionDate(formatDateToIsoDate(date));
			setIsDatePopoverOpen(false);
		},
		timeOptions,
		startMinuteOfDay,
		setStartMinuteOfDay: (val: string | null) => {
			if (val) {
				setFormError(null);
				setStartMinuteOfDay(Number(val));
			}
		},
		endMinuteOfDay,
		setEndMinuteOfDay: (val: string | null) => {
			if (val) {
				setFormError(null);
				setEndMinuteOfDay(Number(val));
			}
		},
		reason,
		setReason,
		formError,
		impactedAppointments,
		activeExceptions,
		handleSubmit,
		cancelScheduleException,
		openDetailSheet,
	};
}
