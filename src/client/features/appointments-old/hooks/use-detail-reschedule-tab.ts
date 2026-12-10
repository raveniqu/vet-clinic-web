import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	buildTimeSlotMinutes,
	CALENDAR_END_MINUTE as GRID_END_MINUTE,
	CALENDAR_START_MINUTE as GRID_START_MINUTE,
} from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { evaluateSlotAvailability } from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	buildBangkokIsoDateTime,
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";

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
			appointmentType: appointment.appointmentType,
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
				(min) => {
					const timeLabel = `${formatMinutesToHhMm(min)} น.`;
					if (!appointment || !rescheduleDate) {
						return { value: String(min), label: timeLabel, disabled: false };
					}
					const evalSlot = evaluateSlotAvailability({
						appointmentDate: rescheduleDate,
						startMinuteOfDay: min,
						endMinuteOfDay: min + durationMinutes,
						veterinarianId: rescheduleVetId,
						petId: appointment.petId,
						petStatus: appointment.petStatus,
						appointmentType: appointment.appointmentType,
						ignoreAppointmentId: appointment.appointmentId,
						businessHours,
						closures,
						workSchedules,
						approvedLeaves,
						scheduleExceptions,
						appointments,
					});
					return {
						value: String(min),
						label: evalSlot.isAvailable ? timeLabel : `${timeLabel} (ไม่ว่าง)`,
						disabled: !evalSlot.isAvailable,
					};
				},
			),
		[
			appointment,
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			durationMinutes,
			rescheduleDate,
			rescheduleVetId,
			scheduleExceptions,
			workSchedules,
		],
	);

	const rescheduleVetOptions = useMemo(
		() => [
			{ value: "UNASSIGNED", label: "ยังไม่ระบุสัตวแพทย์" },
			...vets.map((vet) => {
				if (!appointment || !rescheduleDate) {
					return { value: String(vet.employeeId), label: vet.fullName };
				}
				const evalVet = evaluateSlotAvailability({
					appointmentDate: rescheduleDate,
					startMinuteOfDay: rescheduleStartMin,
					endMinuteOfDay: rescheduleStartMin + durationMinutes,
					veterinarianId: vet.employeeId,
					petId: appointment.petId,
					petStatus: appointment.petStatus,
					appointmentType: appointment.appointmentType,
					ignoreAppointmentId: appointment.appointmentId,
					businessHours,
					closures,
					workSchedules,
					approvedLeaves,
					scheduleExceptions,
					appointments,
				});
				return {
					value: String(vet.employeeId),
					label: evalVet.isAvailable
						? vet.fullName
						: `${vet.fullName} (ไม่ว่างเวลานี้)`,
				};
			}),
		],
		[
			appointment,
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			durationMinutes,
			rescheduleDate,
			rescheduleStartMin,
			scheduleExceptions,
			vets,
			workSchedules,
		],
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
