import { useMemo } from "react";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { buildWeekDates } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { CalendarVetKey } from "#/client/features/appointments/models/appointment/appointment.model";
import { getClinicBusinessIntervalsForDate } from "#/client/shared/helpers/appointment-slot-availability.helper";

export function useAppointmentFilterByVets() {
	const { selectedDateParam, selectedRange } = useAppointmentsHeaderContext();
	const { vets, appointments, businessHours } = useAppointmentsBoardData();
	const {
		visibleVetKeys,
		toggleVisibleVetKey,
		selectAllVets,
		showWeeklyHolidays,
		showInactiveAppointments,
	} = useAppointmentFilterContext();

	const totalSources = vets.length + 1;

	const rangeAppointments = useMemo(() => {
		const isInRange = (appointmentDate: string) => {
			if (selectedRange === "month") {
				return appointmentDate.startsWith(selectedDateParam.slice(0, 7));
			}
			if (selectedRange === "week") {
				const weekDates = buildWeekDates(selectedDateParam);
				const validDates =
					showWeeklyHolidays || businessHours === undefined
						? weekDates
						: weekDates.filter(
								(isoDate) =>
									getClinicBusinessIntervalsForDate(isoDate, businessHours)
										.length > 0,
							);
				return validDates.includes(appointmentDate);
			}
			return appointmentDate === selectedDateParam;
		};

		return appointments.filter(
			(apt) =>
				isInRange(apt.appointmentDate) &&
				(showInactiveAppointments ||
					!INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus)),
		);
	}, [
		appointments,
		businessHours,
		selectedDateParam,
		selectedRange,
		showInactiveAppointments,
		showWeeklyHolidays,
	]);

	const vetOptions = useMemo(() => {
		const activeSet = new Set(visibleVetKeys);
		return [
			...vets.map((vet) => ({
				key: vet.employeeId as CalendarVetKey,
				label: vet.shortName,
				selected: activeSet.has(vet.employeeId),
				countOnDate: rangeAppointments.filter(
					(apt) => apt.veterinarianId === vet.employeeId,
				).length,
			})),
			{
				key: "UNASSIGNED" as CalendarVetKey,
				label: "ไม่ระบุหมอ",
				selected: activeSet.has("UNASSIGNED"),
				countOnDate: rangeAppointments.filter(
					(apt) => apt.veterinarianId === null,
				).length,
			},
		];
	}, [rangeAppointments, vets, visibleVetKeys]);

	const allVetsSelected = visibleVetKeys.length === totalSources;

	const triggerSummaryLabel = useMemo(() => {
		if (allVetsSelected) {
			return "ทั้งหมด";
		}
		if (visibleVetKeys.length === 0) {
			return "ไม่ได้เลือก";
		}
		if (visibleVetKeys.length === 1) {
			const selectedOption = vetOptions.find((option) => option.selected);
			return selectedOption?.label ?? "เลือก 1 รายการ";
		}
		return `เลือก ${visibleVetKeys.length}/${totalSources}`;
	}, [allVetsSelected, totalSources, vetOptions, visibleVetKeys.length]);

	return {
		allVetsSelected,
		visibleCount: visibleVetKeys.length,
		totalSources,
		totalActiveOnDate: rangeAppointments.length,
		triggerSummaryLabel,
		vetOptions,
		toggleVisibleVetKey,
		selectAllVets,
	};
}
