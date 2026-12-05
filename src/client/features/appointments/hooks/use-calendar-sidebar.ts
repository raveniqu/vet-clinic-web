import { useCallback, useMemo } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import {
	APPOINTMENT_TYPE_VISUAL_MAP,
	INACTIVE_BOOKING_STATUSES,
} from "#/client/features/appointments/models/appointments.model";
import {
	formatDateToIsoDate,
	parseIsoDateToUtcNoon,
} from "#/client/features/appointments/models/appointments-calendar.helpers";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments.schema";

const LEGEND_ORDER: readonly AppointmentTypeDto[] = [
	"CONSULTATION",
	"HEALTH_CHECK",
	"VACCINATION",
	"FOLLOW_UP",
	"MEDICAL_TREATMENT",
	"SURGERY",
	"DENTAL",
	"DIAGNOSTIC",
	"OTHER",
];

export function useCalendarSidebar() {
	const {
		todayIso,
		selectedDate,
		setSelectedDate,
		vets,
		visibleVetKeys,
		toggleVisibleVetKey,
		selectAllVets,
		clearAllVets,
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
		appointments,
		closures,
		isMobileSidebarOpen,
		setIsMobileSidebarOpen,
	} = useAppointmentsWorkspaceContext();

	const selectedDateObj = useMemo(
		() => parseIsoDateToUtcNoon(selectedDate),
		[selectedDate],
	);

	const handleMiniCalendarSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			setSelectedDate(formatDateToIsoDate(date));
		},
		[setSelectedDate],
	);

	const appointmentDates = useMemo(() => {
		const dateMap = new Map<string, Date>();
		for (const apt of appointments) {
			if (INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus)) continue;
			if (!dateMap.has(apt.appointmentDate)) {
				dateMap.set(
					apt.appointmentDate,
					parseIsoDateToUtcNoon(apt.appointmentDate),
				);
			}
		}
		return Array.from(dateMap.values());
	}, [appointments]);

	const closureDates = useMemo(() => {
		const dates: Date[] = [];
		for (const closure of closures) {
			if (closure.status !== "SCHEDULED" && closure.status !== "ACTIVE")
				continue;
			const iso = formatDateToIsoDate(new Date(closure.startAt));
			dates.push(parseIsoDateToUtcNoon(iso));
		}
		return dates;
	}, [closures]);

	const dayMetrics = useMemo(() => {
		const dayApts = appointments.filter(
			(item) =>
				item.appointmentDate === selectedDate &&
				!INACTIVE_BOOKING_STATUSES.has(item.bookingStatus),
		);
		const pendingConfirmCount = dayApts.filter(
			(item) => item.bookingStatus === "PENDING_CONFIRMATION",
		).length;
		const checkedInOrServiceCount = dayApts.filter(
			(item) =>
				item.bookingStatus === "CHECKED_IN" ||
				item.bookingStatus === "IN_SERVICE",
		).length;
		return {
			totalActive: dayApts.length,
			pendingConfirmCount,
			checkedInOrServiceCount,
			isSelectedToday: selectedDate === todayIso,
		};
	}, [appointments, selectedDate, todayIso]);

	const vetItems = useMemo(() => {
		const activeSet = new Set(visibleVetKeys);
		return [
			...vets.map((vet) => ({
				key: vet.employeeId as number | "UNASSIGNED",
				label: vet.fullName,
				specialty: vet.specialty,
				checked: activeSet.has(vet.employeeId),
				countToday: appointments.filter(
					(apt) =>
						apt.appointmentDate === selectedDate &&
						apt.veterinarianId === vet.employeeId &&
						!INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus),
				).length,
			})),
			{
				key: "UNASSIGNED" as const,
				label: "ยังไม่ระบุสัตวแพทย์",
				specialty: "รอจัดสรรหน้างาน",
				checked: activeSet.has("UNASSIGNED"),
				countToday: appointments.filter(
					(apt) =>
						apt.appointmentDate === selectedDate &&
						apt.veterinarianId === null &&
						!INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus),
				).length,
			},
		];
	}, [appointments, selectedDate, vets, visibleVetKeys]);

	const legendItems = useMemo(
		() =>
			LEGEND_ORDER.map((type) => ({
				type,
				...APPOINTMENT_TYPE_VISUAL_MAP[type],
			})),
		[],
	);

	return {
		selectedDate,
		selectedDateObj,
		handleMiniCalendarSelect,
		appointmentDates,
		closureDates,
		dayMetrics,
		vetItems,
		toggleVisibleVetKey,
		selectAllVets,
		clearAllVets,
		allVetsSelected: visibleVetKeys.length === vets.length + 1,
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
		legendItems,
		isMobileSidebarOpen,
		setIsMobileSidebarOpen,
	};
}
