import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	buildReminderChannelOptions,
	REMINDER_TYPE_LABEL_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentActions } from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	appointmentDetailReminderFormSchema,
	INITIAL_APPOINTMENT_DETAIL_REMINDER_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { AppointmentReminderTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

export const APPOINTMENT_DETAIL_REMINDER_FORM_ID =
	"appointment-detail-reminder-form";

export interface ReminderMessagePreset {
	readonly key: string;
	readonly label: string;
	readonly reminderType: AppointmentReminderTypeDto;
	readonly message: string;
}

const REMINDER_TYPE_ORDER: readonly AppointmentReminderTypeDto[] = [
	"BEFORE_APPOINTMENT",
	"CONFIRMATION_FOLLOW_UP",
	"APPOINTMENT_UPDATE",
	"APPOINTMENT_CANCELLATION",
];

export function useAppointmentDetailReminderDialog() {
	const { appointment, getVetShortName, activeDialog, closeDialog } =
		useAppointmentDetailContext();
	const { createAppointmentReminder, isCreatingAppointmentReminder } =
		useAppointmentActions();

	const isOpen = activeDialog === "reminder" && appointment !== null;
	const appointmentRef = useRef(appointment);
	appointmentRef.current = appointment;

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_DETAIL_REMINDER_VALUES,
		validators: {
			onSubmit: appointmentDetailReminderFormSchema,
		},
		onSubmit: async ({ value }) => {
			const current = appointmentRef.current;
			if (!current) return;
			await createAppointmentReminder({
				appointmentId: current.appointmentId,
				reminderType: value.reminderType,
				channel: value.channel,
				messageContent: value.messageContent.trim(),
			});
			closeDialog();
		},
	});

	const presets = useMemo<readonly ReminderMessagePreset[]>(() => {
		if (!appointment) return [];
		const dateLabel = formatThaiShortDate(appointment.appointmentDate);
		const timeRangeLabel = formatThaiTimeRangeFromIsos(
			appointment.scheduledStartAt,
			appointment.scheduledEndAt,
		);
		const vetName = getVetShortName(appointment.veterinarianId);

		return [
			{
				key: "remind-upcoming",
				label: "แจ้งเตือนวัน-เวลานัด",
				reminderType: "BEFORE_APPOINTMENT",
				message: `แจ้งเตือนนัดหมาย ${appointment.petName} วันที่ ${dateLabel} เวลา ${timeRangeLabel} (${vetName}) กรุณามาก่อนเวลานัด 10-15 นาทีครับ/ค่ะ`,
			},
			{
				key: "confirm-call",
				label: "ติดต่อยืนยันการมานัด",
				reminderType: "CONFIRMATION_FOLLOW_UP",
				message: `ติดต่อคุณ ${appointment.ownerName} เพื่อยืนยันการพาน้อง ${appointment.petName} เข้าตรวจวันที่ ${dateLabel} เวลา ${timeRangeLabel} เรียบร้อย`,
			},
			{
				key: "update-schedule",
				label: "แจ้งอัปเดตกำหนดนัด",
				reminderType: "APPOINTMENT_UPDATE",
				message: `แจ้งอัปเดตนัดหมาย ${appointment.petName} (${appointment.appointmentNumber}) เป็นวันที่ ${dateLabel} เวลา ${timeRangeLabel} กับ ${vetName}`,
			},
		];
	}, [appointment, getVetShortName]);

	useEffect(() => {
		if (!isOpen || !appointmentRef.current) {
			form.reset(INITIAL_APPOINTMENT_DETAIL_REMINDER_VALUES, {
				keepDefaultValues: true,
			});
			return;
		}
		const current = appointmentRef.current;
		const defaultPreset = presets[0];
		form.reset(
			{
				reminderType: "BEFORE_APPOINTMENT",
				channel: current.ownerAppointmentConsent ? "LINE_OA" : "PHONE",
				messageContent: defaultPreset?.message ?? "",
			},
			{ keepDefaultValues: true },
		);
	}, [form, isOpen, presets]);

	const selectedChannel = useStore(form.store, (state) => state.values.channel);

	const reminderTypeOptions = useMemo(
		() =>
			REMINDER_TYPE_ORDER.map((type) => ({
				value: type,
				label: REMINDER_TYPE_LABEL_MAP[type],
			})),
		[],
	);

	const channelOptions = useMemo(
		() =>
			buildReminderChannelOptions(appointment?.ownerAppointmentConsent ?? true),
		[appointment?.ownerAppointmentConsent],
	);

	const applyPreset = useCallback(
		(preset: ReminderMessagePreset) => {
			form.setFieldValue("reminderType", preset.reminderType);
			form.setFieldValue("messageContent", preset.message);
		},
		[form],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen && !isCreatingAppointmentReminder) {
				closeDialog();
			}
		},
		[closeDialog, isCreatingAppointmentReminder],
	);

	return {
		isOpen,
		formId: APPOINTMENT_DETAIL_REMINDER_FORM_ID,
		form,
		appointment,
		hasPdpaConsent: appointment?.ownerAppointmentConsent ?? true,
		selectedChannel,
		reminderTypeOptions,
		channelOptions,
		presets,
		isPending: isCreatingAppointmentReminder,
		applyPreset,
		closeDialog,
		handleOpenChange,
	};
}
