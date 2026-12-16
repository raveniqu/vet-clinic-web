import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { buildReminderChannelOptions } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentActions } from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	appointmentDetailReassignVetFormSchema,
	INITIAL_APPOINTMENT_DETAIL_REASSIGN_VET_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { evaluateSlotAvailability } from "#/client/shared/helpers/appointment-slot-availability.helper";
import { getBangkokMinuteOfDay } from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export const APPOINTMENT_DETAIL_REASSIGN_VET_FORM_ID =
	"appointment-detail-reassign-vet-form";

export function useAppointmentDetailReassignVetDialog() {
	const {
		appointment,
		appointments,
		vets,
		getVetShortName,
		workSchedules,
		approvedLeaves,
		businessHours,
		closures,
		scheduleExceptions,
		activeDialog,
		detailDialogPrefill,
		closeDialog,
	} = useAppointmentDetailContext();
	const { reassignAppointmentVet, isReassigningAppointmentVet } =
		useAppointmentActions();

	const isOpen = activeDialog === "reassign-vet" && appointment !== null;
	const appointmentRef = useRef(appointment);
	appointmentRef.current = appointment;
	const detailPrefillRef = useRef(detailDialogPrefill);
	detailPrefillRef.current = detailDialogPrefill;

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_DETAIL_REASSIGN_VET_VALUES,
		validators: {
			onSubmit: appointmentDetailReassignVetFormSchema,
		},
		onSubmit: async ({ value }) => {
			const current = appointmentRef.current;
			const nextVetId = Number(value.newVeterinarianId);
			if (!current || !Number.isInteger(nextVetId) || nextVetId <= 0) return;

			await reassignAppointmentVet({
				appointmentId: current.appointmentId,
				newVeterinarianId: nextVetId,
				reason: value.reason.trim() || null,
				sendNoticeIfConsented: current.ownerAppointmentConsent
					? value.sendNoticeIfConsented
					: false,
				noticeChannel: current.ownerAppointmentConsent
					? value.noticeChannel
					: "PHONE",
			});
			closeDialog();
		},
	});

	const vetOptions = useMemo(() => {
		if (!appointment) return [];
		const startMin = getBangkokMinuteOfDay(appointment.scheduledStartAt);
		const endMin = getBangkokMinuteOfDay(appointment.scheduledEndAt);

		return vets.map((vet) => {
			const isCurrentVet = appointment.veterinarianId === vet.employeeId;
			if (isCurrentVet) {
				return {
					value: String(vet.employeeId),
					label: `${vet.fullName} (ผู้รับผิดชอบปัจจุบัน)`,
					disabled: true,
				};
			}

			if (startMin === null || endMin === null) {
				return {
					value: String(vet.employeeId),
					label: vet.fullName,
					disabled: false,
				};
			}

			const evaluation = evaluateSlotAvailability({
				appointmentDate: appointment.appointmentDate,
				startMinuteOfDay: startMin,
				endMinuteOfDay: endMin,
				veterinarianId: vet.employeeId,
				petId: appointment.petId,
				petStatus: appointment.petStatus,
				appointmentType: appointment.appointmentType,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
				appointments,
				ignoreAppointmentId: appointment.appointmentId,
			});
			const firstConflict = evaluation.hardConflicts[0];
			return {
				value: String(vet.employeeId),
				label:
					!evaluation.isAvailable && firstConflict
						? `${vet.fullName} (${firstConflict.message})`
						: vet.licenseNumber
							? `${vet.fullName} · ${vet.licenseNumber}`
							: vet.fullName,
				disabled: !evaluation.isAvailable,
			};
		});
	}, [
		appointment,
		appointments,
		approvedLeaves,
		businessHours,
		closures,
		scheduleExceptions,
		vets,
		workSchedules,
	]);

	const vetOptionsRef = useRef(vetOptions);
	vetOptionsRef.current = vetOptions;

	useEffect(() => {
		if (!isOpen || !appointmentRef.current) {
			form.reset(INITIAL_APPOINTMENT_DETAIL_REASSIGN_VET_VALUES, {
				keepDefaultValues: true,
			});
			return;
		}
		const current = appointmentRef.current;
		const firstAvailable = vetOptionsRef.current.find((opt) => !opt.disabled);
		form.reset(
			{
				newVeterinarianId: firstAvailable?.value ?? "",
				reason: detailPrefillRef.current?.prefillReassignReason ?? "",
				sendNoticeIfConsented: current.ownerAppointmentConsent,
				noticeChannel: current.ownerAppointmentConsent ? "LINE_OA" : "PHONE",
			},
			{ keepDefaultValues: true },
		);
	}, [form, isOpen]);

	const sendNoticeIfConsented = useStore(
		form.store,
		(state) => state.values.sendNoticeIfConsented,
	);

	const hasAnyAvailableVet = useMemo(
		() => vetOptions.some((opt) => !opt.disabled),
		[vetOptions],
	);

	const channelOptions = useMemo(
		() =>
			buildReminderChannelOptions(appointment?.ownerAppointmentConsent ?? true),
		[appointment?.ownerAppointmentConsent],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen && !isReassigningAppointmentVet) {
				closeDialog();
			}
		},
		[closeDialog, isReassigningAppointmentVet],
	);

	const slotSummary = appointment
		? `${formatThaiShortDate(appointment.appointmentDate)} · ${formatThaiTimeRangeFromIsos(appointment.scheduledStartAt, appointment.scheduledEndAt)}`
		: "";
	const currentVetLabel = appointment
		? getVetShortName(appointment.veterinarianId)
		: "";

	return {
		isOpen,
		formId: APPOINTMENT_DETAIL_REASSIGN_VET_FORM_ID,
		form,
		appointment,
		slotSummary,
		currentVetLabel,
		vetOptions,
		hasAnyAvailableVet,
		hasPdpaConsent: appointment?.ownerAppointmentConsent ?? true,
		sendNoticeIfConsented,
		channelOptions,
		isPending: isReassigningAppointmentVet,
		closeDialog,
		handleOpenChange,
	};
}
