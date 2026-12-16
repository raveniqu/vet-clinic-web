import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import {
	addDaysToIsoDate,
	buildBangkokIsoDateTime,
	formatDateToIsoDate,
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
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

export interface ReminderSchedulePreset {
	readonly key: string;
	readonly label: string;
	readonly isoDate: string;
	readonly minuteOfDay: number;
}

const REMINDER_TYPE_ORDER: readonly AppointmentReminderTypeDto[] = [
	"BEFORE_APPOINTMENT",
	"CONFIRMATION_FOLLOW_UP",
	"APPOINTMENT_UPDATE",
	"APPOINTMENT_CANCELLATION",
];

const SCHEDULE_START_MINUTE = 6 * 60;
const SCHEDULE_END_MINUTE = 21 * 60 + 30;
const SCHEDULE_STEP_MINUTES = 30;

function resolveNextFutureSlot(todayIso: string): {
	isoDate: string;
	minuteOfDay: number;
} {
	const nowMs = Date.now();
	for (
		let min = SCHEDULE_START_MINUTE;
		min <= SCHEDULE_END_MINUTE;
		min += SCHEDULE_STEP_MINUTES
	) {
		if (Date.parse(buildBangkokIsoDateTime(todayIso, min)) > nowMs) {
			return { isoDate: todayIso, minuteOfDay: min };
		}
	}
	return {
		isoDate: addDaysToIsoDate(todayIso, 1),
		minuteOfDay: 9 * 60,
	};
}

export function useAppointmentDetailReminderDialog() {
	const { appointment, todayIso, getVetShortName, activeDialog, closeDialog } =
		useAppointmentDetailContext();
	const { createAppointmentReminder, isCreatingAppointmentReminder } =
		useAppointmentActions();

	const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);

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
			const shouldSchedule =
				current.ownerAppointmentConsent &&
				value.channel === "LINE_OA" &&
				value.scheduleMode === "SCHEDULED";
			const parsedMinute = Number(value.scheduledMinuteOfDay);
			const scheduledAt = shouldSchedule
				? buildBangkokIsoDateTime(value.scheduledDate, parsedMinute)
				: undefined;

			await createAppointmentReminder({
				appointmentId: current.appointmentId,
				reminderType: value.reminderType,
				channel: value.channel,
				messageContent: value.messageContent.trim(),
				scheduledAt,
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

	const schedulePresets = useMemo<readonly ReminderSchedulePreset[]>(() => {
		if (!appointment) return [];
		const nowMs = Date.now();
		const aptStartMin = getBangkokMinuteOfDay(appointment.scheduledStartAt);
		const twoHoursBeforeMin = aptStartMin - 120;
		const twoHoursBeforeDate =
			twoHoursBeforeMin >= 0
				? appointment.appointmentDate
				: addDaysToIsoDate(appointment.appointmentDate, -1);
		const normalizedTwoHoursBeforeMin =
			twoHoursBeforeMin >= 0 ? twoHoursBeforeMin : 24 * 60 + twoHoursBeforeMin;

		const candidates: readonly ReminderSchedulePreset[] = [
			{
				key: "day-before-evening",
				label: "1 วันก่อนนัด (17:00 น.)",
				isoDate: addDaysToIsoDate(appointment.appointmentDate, -1),
				minuteOfDay: 17 * 60,
			},
			{
				key: "same-morning",
				label: "เช้าวันนัด (08:30 น.)",
				isoDate: appointment.appointmentDate,
				minuteOfDay: 8 * 60 + 30,
			},
			{
				key: "two-hours-before",
				label: `2 ชม. ก่อนนัด (${formatMinutesToHhMm(normalizedTwoHoursBeforeMin)} น.)`,
				isoDate: twoHoursBeforeDate,
				minuteOfDay: normalizedTwoHoursBeforeMin,
			},
		];

		const seen = new Set<string>();
		const valid: ReminderSchedulePreset[] = [];
		for (const candidate of candidates) {
			const iso = buildBangkokIsoDateTime(
				candidate.isoDate,
				candidate.minuteOfDay,
			);
			if (Date.parse(iso) <= nowMs) continue;
			const dedupeKey = `${candidate.isoDate}|${candidate.minuteOfDay}`;
			if (seen.has(dedupeKey)) continue;
			seen.add(dedupeKey);
			valid.push(candidate);
		}
		return valid;
	}, [appointment]);

	useEffect(() => {
		if (!isOpen || !appointmentRef.current) {
			setIsDatePopoverOpen(false);
			form.reset(INITIAL_APPOINTMENT_DETAIL_REMINDER_VALUES, {
				keepDefaultValues: true,
			});
			return;
		}
		const current = appointmentRef.current;
		const defaultPreset = presets[0];
		const defaultSchedule =
			schedulePresets[0] ?? resolveNextFutureSlot(todayIso);

		form.reset(
			{
				reminderType: "BEFORE_APPOINTMENT",
				channel: current.ownerAppointmentConsent ? "LINE_OA" : "PHONE",
				scheduleMode: "IMMEDIATE",
				scheduledDate: defaultSchedule.isoDate,
				scheduledMinuteOfDay: String(defaultSchedule.minuteOfDay),
				messageContent: defaultPreset?.message ?? "",
			},
			{ keepDefaultValues: true },
		);
	}, [form, isOpen, presets, schedulePresets, todayIso]);

	const selectedChannel = useStore(form.store, (state) => state.values.channel);
	const selectedScheduleMode = useStore(
		form.store,
		(state) => state.values.scheduleMode,
	);
	const selectedScheduledDate = useStore(
		form.store,
		(state) => state.values.scheduledDate,
	);
	const selectedScheduledMinute = useStore(
		form.store,
		(state) => state.values.scheduledMinuteOfDay,
	);
	const hasPdpaConsent = appointment?.ownerAppointmentConsent ?? true;
	const canScheduleReminder = hasPdpaConsent && selectedChannel === "LINE_OA";
	const isScheduledMode =
		canScheduleReminder && selectedScheduleMode === "SCHEDULED";

	const selectedDateObject = useMemo(
		() =>
			selectedScheduledDate
				? parseIsoDateToUtcNoon(selectedScheduledDate)
				: undefined,
		[selectedScheduledDate],
	);

	const selectedDateLabel = useMemo(
		() =>
			selectedScheduledDate
				? formatThaiShortDate(selectedScheduledDate)
				: "เลือกวันที่",
		[selectedScheduledDate],
	);

	const scheduledTimeOptions = useMemo(() => {
		const minutesList: number[] = [];
		for (
			let min = SCHEDULE_START_MINUTE;
			min <= SCHEDULE_END_MINUTE;
			min += SCHEDULE_STEP_MINUTES
		) {
			minutesList.push(min);
		}
		const selectedMin = Number(selectedScheduledMinute);
		if (
			Number.isFinite(selectedMin) &&
			Number.isInteger(selectedMin) &&
			selectedMin >= 0 &&
			selectedMin < 24 * 60 &&
			!minutesList.includes(selectedMin)
		) {
			minutesList.push(selectedMin);
			minutesList.sort((a, b) => a - b);
		}

		const nowMs = Date.now();
		return minutesList.map((min) => {
			const label = `${formatMinutesToHhMm(min)} น.`;
			const isPastForDate =
				selectedScheduledDate.length > 0 &&
				Date.parse(buildBangkokIsoDateTime(selectedScheduledDate, min)) <=
					nowMs;
			return {
				value: String(min),
				label: isPastForDate ? `${label} (ผ่านมาแล้ว)` : label,
				disabled: isPastForDate,
			};
		});
	}, [selectedScheduledDate, selectedScheduledMinute]);

	const isScheduledAfterAppointment = useMemo(() => {
		if (!isScheduledMode || !appointment || !selectedScheduledDate) {
			return false;
		}
		const minute = Number(selectedScheduledMinute);
		if (!Number.isFinite(minute)) return false;
		const scheduledMs = Date.parse(
			buildBangkokIsoDateTime(selectedScheduledDate, minute),
		);
		const aptStartMs = Date.parse(appointment.scheduledStartAt);
		return (
			!Number.isNaN(scheduledMs) &&
			!Number.isNaN(aptStartMs) &&
			scheduledMs > aptStartMs
		);
	}, [
		appointment,
		isScheduledMode,
		selectedScheduledDate,
		selectedScheduledMinute,
	]);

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

	const handleChannelEdited = useCallback(() => {
		const nextChannel = form.state.values.channel;
		if (nextChannel !== "LINE_OA") {
			form.setFieldValue("scheduleMode", "IMMEDIATE");
		}
	}, [form]);

	const handleScheduleModeChange = useCallback(
		(nextValues: readonly unknown[]) => {
			const nextMode = nextValues[0];
			if (nextMode !== "IMMEDIATE" && nextMode !== "SCHEDULED") return;
			form.setFieldValue("scheduleMode", nextMode);
			if (nextMode === "SCHEDULED") {
				const currentDate = form.state.values.scheduledDate;
				const currentMin = Number(form.state.values.scheduledMinuteOfDay);
				const isStillValidFuture =
					currentDate.length > 0 &&
					Number.isFinite(currentMin) &&
					Date.parse(buildBangkokIsoDateTime(currentDate, currentMin)) >
						Date.now();
				if (!isStillValidFuture) {
					const nextSlot =
						schedulePresets[0] ?? resolveNextFutureSlot(todayIso);
					form.setFieldValue("scheduledDate", nextSlot.isoDate);
					form.setFieldValue(
						"scheduledMinuteOfDay",
						String(nextSlot.minuteOfDay),
					);
				}
			}
		},
		[form, schedulePresets, todayIso],
	);

	const handleSelectScheduledDate = useCallback(
		(date: Date | undefined) => {
			if (!date) {
				setIsDatePopoverOpen(false);
				return;
			}
			form.setFieldValue("scheduledDate", formatDateToIsoDate(date));
			setIsDatePopoverOpen(false);
		},
		[form],
	);

	const applySchedulePreset = useCallback(
		(preset: ReminderSchedulePreset) => {
			form.setFieldValue("scheduledDate", preset.isoDate);
			form.setFieldValue("scheduledMinuteOfDay", String(preset.minuteOfDay));
		},
		[form],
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
		hasPdpaConsent,
		selectedChannel,
		canScheduleReminder,
		isScheduledMode,
		selectedScheduleMode,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		selectedDateObject,
		selectedDateLabel,
		scheduledTimeOptions,
		schedulePresets,
		isScheduledAfterAppointment,
		reminderTypeOptions,
		channelOptions,
		presets,
		isPending: isCreatingAppointmentReminder,
		handleChannelEdited,
		handleScheduleModeChange,
		handleSelectScheduledDate,
		applySchedulePreset,
		applyPreset,
		closeDialog,
		handleOpenChange,
	};
}
