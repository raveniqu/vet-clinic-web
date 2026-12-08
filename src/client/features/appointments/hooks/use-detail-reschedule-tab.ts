import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { evaluateSlotAvailability } from "#/client/features/appointments/models/appointment-availability.helpers";
import {
	buildBangkokIsoDateTime,
	buildTimeSlotMinutes,
	formatMinutesToHhMm,
	CALENDAR_END_MINUTE as GRID_END_MINUTE,
	CALENDAR_START_MINUTE as GRID_START_MINUTE,
	getBangkokMinuteOfDay,
} from "#/client/features/appointments/models/appointments-calendar.helpers";

export function useDetailRescheduleTab() {
	const {
		appointments,
		vets,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	} = useAppointmentsWorkspaceContext();
	const { activeOverlay, openRescheduleConfirm } =
		useAppointmentsOverlaysContext();

	const appointment = useMemo(() => {
		if (activeOverlay?.kind !== "DETAIL") return null;
		return (
			appointments.find(
				(item) => item.appointmentId === activeOverlay.appointmentId,
			) ?? null
		);
	}, [activeOverlay, appointments]);

	const [rescheduleDate, setRescheduleDate] = useState("");
	const [rescheduleStartMin, setRescheduleStartMin] = useState(540);
	const [rescheduleVetId, setRescheduleVetId] = useState<number | null>(null);

	useEffect(() => {
		if (!appointment) return;
		setRescheduleDate(appointment.appointmentDate);
		setRescheduleStartMin(getBangkokMinuteOfDay(appointment.scheduledStartAt));
		setRescheduleVetId(appointment.veterinarianId);
	}, [appointment]);

	const durationMinutes = useMemo(() => {
		if (!appointment) return 30;
		return Math.max(
			15,
			Math.round(
				(Date.parse(appointment.scheduledEndAt) -
					Date.parse(appointment.scheduledStartAt)) /
					60_000,
			),
		);
	}, [appointment]);

	const rescheduleEvaluation = useMemo(() => {
		if (!appointment || !rescheduleDate) {
			return null;
		}
		return evaluateSlotAvailability({
			appointmentDate: rescheduleDate,
			startMinuteOfDay: rescheduleStartMin,
			endMinuteOfDay: rescheduleStartMin + durationMinutes,
			veterinarianId: rescheduleVetId,
			petId: appointment.petId,
			petStatus: appointment.petStatus,
			ignoreAppointmentId: appointment.appointmentId,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			scheduleExceptions,
			appointments,
		});
	}, [
		appointment,
		appointments,
		approvedLeaves,
		businessHours,
		closures,
		durationMinutes,
		rescheduleDate,
		rescheduleStartMin,
		rescheduleVetId,
		scheduleExceptions,
		workSchedules,
	]);

	const handleSubmitReschedulePreview = useCallback(() => {
		if (!appointment || !rescheduleEvaluation?.isAvailable) return;
		openRescheduleConfirm({
			appointment,
			targetDate: rescheduleDate,
			targetStartAt: buildBangkokIsoDateTime(
				rescheduleDate,
				rescheduleStartMin,
			),
			targetEndAt: buildBangkokIsoDateTime(
				rescheduleDate,
				rescheduleStartMin + durationMinutes,
			),
			targetVeterinarianId: rescheduleVetId,
			source: "KEYBOARD_OR_SHEET",
		});
	}, [
		appointment,
		durationMinutes,
		openRescheduleConfirm,
		rescheduleDate,
		rescheduleEvaluation?.isAvailable,
		rescheduleStartMin,
		rescheduleVetId,
	]);

	const rescheduleTimeOptions = useMemo(
		() =>
			buildTimeSlotMinutes(GRID_START_MINUTE, GRID_END_MINUTE - 15, 15).map(
				(min) => ({
					value: String(min),
					label: `${formatMinutesToHhMm(min)} น.`,
				}),
			),
		[],
	);

	const rescheduleVetOptions = useMemo(
		() => [
			{ value: "UNASSIGNED", label: "ยังไม่ระบุสัตวแพทย์" },
			...vets.map((vet) => ({
				value: String(vet.employeeId),
				label: vet.fullName,
			})),
		],
		[vets],
	);

	return {
		hasAppointment: appointment !== null,
		rescheduleDate,
		setRescheduleDate,
		rescheduleStartMin,
		setRescheduleStartMin,
		rescheduleVetId,
		setRescheduleVetId,
		rescheduleTimeOptions,
		rescheduleVetOptions,
		rescheduleEvaluation,
		handleSubmitReschedulePreview,
	};
}
