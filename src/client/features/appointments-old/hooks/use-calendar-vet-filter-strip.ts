import { useMemo } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import type { CalendarVetKey } from "#/client/features/appointments-old/models/appointments.model";
import { INACTIVE_BOOKING_STATUSES } from "#/client/features/appointments-old/models/appointments.model";

export function useCalendarVetFilterStrip() {
	const {
		selectedDate,
		vets,
		visibleVetKeys,
		toggleVisibleVetKey,
		selectAllVets,
		appointments,
	} = useAppointmentsWorkspaceContext();

	const totalSources = vets.length + 1;

	const totalActiveOnDate = useMemo(
		() =>
			appointments.filter(
				(apt) =>
					apt.appointmentDate === selectedDate &&
					!INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus),
			).length,
		[appointments, selectedDate],
	);

	const vetOptions = useMemo(() => {
		const activeSet = new Set(visibleVetKeys);
		return [
			...vets.map((vet) => ({
				key: vet.employeeId as CalendarVetKey,
				label: vet.shortName,
				selected: activeSet.has(vet.employeeId),
				countOnDate: appointments.filter(
					(apt) =>
						apt.appointmentDate === selectedDate &&
						apt.veterinarianId === vet.employeeId &&
						!INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus),
				).length,
			})),
			{
				key: "UNASSIGNED" as CalendarVetKey,
				label: "ไม่ระบุหมอ",
				selected: activeSet.has("UNASSIGNED"),
				countOnDate: appointments.filter(
					(apt) =>
						apt.appointmentDate === selectedDate &&
						apt.veterinarianId === null &&
						!INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus),
				).length,
			},
		];
	}, [appointments, selectedDate, vets, visibleVetKeys]);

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
		totalActiveOnDate,
		triggerSummaryLabel,
		vetOptions,
		toggleVisibleVetKey,
		selectAllVets,
	};
}
