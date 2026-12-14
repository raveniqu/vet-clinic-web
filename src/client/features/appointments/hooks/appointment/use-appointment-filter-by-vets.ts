import { useMemo } from "react";
import { useAppointmentFilterContext } from "#/client/features/appointments/contexts/appointment/appointment-filter.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { CalendarVetKey } from "#/client/features/appointments/models/appointment.model";

export function useAppointmentFilterByVets() {
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const { vets, appointments } = useAppointmentsBoardData();
	const {
		visibleVetKeys,
		toggleVisibleVetKey,
		selectAllVets,
		showInactiveAppointments,
	} = useAppointmentFilterContext();

	const totalSources = vets.length + 1;

	const dateAppointments = useMemo(
		() =>
			appointments.filter(
				(apt) =>
					apt.appointmentDate === selectedDateParam &&
					(showInactiveAppointments ||
						!INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus)),
			),
		[appointments, selectedDateParam, showInactiveAppointments],
	);

	const vetOptions = useMemo(() => {
		const activeSet = new Set(visibleVetKeys);
		return [
			...vets.map((vet) => ({
				key: vet.employeeId as CalendarVetKey,
				label: vet.shortName,
				selected: activeSet.has(vet.employeeId),
				countOnDate: dateAppointments.filter(
					(apt) => apt.veterinarianId === vet.employeeId,
				).length,
			})),
			{
				key: "UNASSIGNED" as CalendarVetKey,
				label: "ไม่ระบุหมอ",
				selected: activeSet.has("UNASSIGNED"),
				countOnDate: dateAppointments.filter(
					(apt) => apt.veterinarianId === null,
				).length,
			},
		];
	}, [dateAppointments, vets, visibleVetKeys]);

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
		totalActiveOnDate: dateAppointments.length,
		triggerSummaryLabel,
		vetOptions,
		toggleVisibleVetKey,
		selectAllVets,
	};
}
