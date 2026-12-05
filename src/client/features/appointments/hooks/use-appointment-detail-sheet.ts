import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { evaluateSlotAvailability } from "#/client/features/appointments/models/appointment-availability.helpers";
import {
	getAllowedAppointmentActions,
	getAppointmentTypeLabel,
	getBookingChannelLabel,
	getBookingStatusMeta,
	getCancellationTypeLabel,
	getConfirmationStatusMeta,
	getReminderChannelLabel,
	getReminderDeliveryStatusMeta,
	getReminderTypeLabel,
	getTemperamentCautionLabel,
	isDigitalReminderChannel,
} from "#/client/features/appointments/models/appointment-transitions.helpers";
import { APPOINTMENT_TYPE_VISUAL_MAP } from "#/client/features/appointments/models/appointments.model";
import {
	buildBangkokIsoDateTime,
	buildTimeSlotMinutes,
	formatMinutesToHhMm,
	formatThaiLongDateHeading,
	formatThaiTimeRangeFromIsos,
	CALENDAR_END_MINUTE as GRID_END_MINUTE,
	CALENDAR_START_MINUTE as GRID_START_MINUTE,
	getBangkokMinuteOfDay,
} from "#/client/features/appointments/models/appointments-calendar.helpers";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import type {
	ConfirmationStatusDto,
	ReminderChannelDto,
	ReminderTypeDto,
} from "#/shared/schemas/appointments.schema";

const REMINDER_CHANNELS: readonly ReminderChannelDto[] = [
	"PHONE",
	"LINE_OA",
	"SMS",
	"EMAIL",
];

const CONFIRMATION_OPTIONS: readonly ConfirmationStatusDto[] = [
	"PENDING",
	"CONFIRMED",
	"DECLINED",
	"NO_RESPONSE",
];

export function useAppointmentDetailSheet() {
	const {
		appointments,
		vets,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		getVetDisplayName,
		getRemindersForAppointment,
		confirmBooking,
		updateConfirmationStatus,
		createReminder,
	} = useAppointmentsWorkspaceContext();
	const {
		activeOverlay,
		closeActiveOverlay,
		openDetailSheet,
		openEditBooking,
		openRescheduleConfirm,
		openCheckInDialog,
		openNoShowDialog,
		openCancelDialog,
	} = useAppointmentsOverlaysContext();

	const isOpen = activeOverlay?.kind === "DETAIL";
	const appointment = useMemo(() => {
		if (activeOverlay?.kind !== "DETAIL") return null;
		return (
			appointments.find(
				(item) => item.appointmentId === activeOverlay.appointmentId,
			) ?? null
		);
	}, [activeOverlay, appointments]);

	const [isRescheduleEditorOpen, setIsRescheduleEditorOpen] = useState(false);
	const [rescheduleDate, setRescheduleDate] = useState("");
	const [rescheduleStartMin, setRescheduleStartMin] = useState(540);
	const [rescheduleVetId, setRescheduleVetId] = useState<number | null>(null);

	const [reminderType, setReminderType] = useState<ReminderTypeDto>(
		"CONFIRMATION_FOLLOW_UP",
	);
	const [reminderChannel, setReminderChannel] =
		useState<ReminderChannelDto>("PHONE");
	const [reminderMessage, setReminderMessage] = useState("");

	useEffect(() => {
		if (!appointment) return;
		setIsRescheduleEditorOpen(false);
		setRescheduleDate(appointment.appointmentDate);
		setRescheduleStartMin(getBangkokMinuteOfDay(appointment.scheduledStartAt));
		setRescheduleVetId(appointment.veterinarianId);
		const defaultChannel: ReminderChannelDto =
			appointment.ownerAppointmentConsent && appointment.ownerLineId
				? "LINE_OA"
				: "PHONE";
		setReminderChannel(defaultChannel);
		setReminderMessage(
			`แจ้งเตือนนัดหมาย ${appointment.petName} วันที่ ${formatThaiShortDate(appointment.appointmentDate)} เวลา ${formatThaiTimeRangeFromIsos(appointment.scheduledStartAt, appointment.scheduledEndAt)}`,
		);
	}, [appointment]);

	const permissions = useMemo(
		() => (appointment ? getAllowedAppointmentActions(appointment) : null),
		[appointment],
	);

	const reminders = useMemo(
		() =>
			appointment ? getRemindersForAppointment(appointment.appointmentId) : [],
		[appointment, getRemindersForAppointment],
	);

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
		if (!appointment || !isRescheduleEditorOpen || !rescheduleDate) {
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
		isRescheduleEditorOpen,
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

	const handleSendReminder = useCallback(() => {
		if (!appointment || reminderMessage.trim().length === 0) return;
		createReminder({
			appointmentId: appointment.appointmentId,
			reminderType,
			channel: reminderChannel,
			messageContent: reminderMessage.trim(),
		});
	}, [
		appointment,
		createReminder,
		reminderChannel,
		reminderMessage,
		reminderType,
	]);

	const reminderChannelOptions = useMemo(() => {
		const pdpaAllowed = appointment?.ownerAppointmentConsent ?? false;
		return REMINDER_CHANNELS.map((ch) => ({
			value: ch,
			label:
				isDigitalReminderChannel(ch) && !pdpaAllowed
					? `${getReminderChannelLabel(ch)} (งดตาม PDPA)`
					: getReminderChannelLabel(ch),
			disabled: isDigitalReminderChannel(ch) && !pdpaAllowed,
		}));
	}, [appointment?.ownerAppointmentConsent]);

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

	const confirmationOptions = useMemo(
		() =>
			CONFIRMATION_OPTIONS.map((status) => ({
				value: status,
				label: getConfirmationStatusMeta(status).label,
			})),
		[],
	);

	return {
		isOpen,
		closeSheet: closeActiveOverlay,
		appointment,
		permissions,
		typeLabel: appointment
			? getAppointmentTypeLabel(appointment.appointmentType)
			: "",
		typeMeta: appointment
			? APPOINTMENT_TYPE_VISUAL_MAP[appointment.appointmentType]
			: null,
		bookingMeta: appointment
			? getBookingStatusMeta(appointment.bookingStatus)
			: null,
		confirmationMeta: appointment
			? getConfirmationStatusMeta(appointment.confirmationStatus)
			: null,
		confirmationOptions,
		bookingChannelLabel: appointment
			? getBookingChannelLabel(appointment.bookingChannel)
			: "",
		dateHeading: appointment
			? formatThaiLongDateHeading(appointment.appointmentDate)
			: "",
		timeRangeLabel: appointment
			? formatThaiTimeRangeFromIsos(
					appointment.scheduledStartAt,
					appointment.scheduledEndAt,
				)
			: "",
		vetDisplayName: appointment
			? getVetDisplayName(appointment.veterinarianId)
			: "",
		formattedPhone: appointment
			? formatPhoneNumber(appointment.ownerPhone)
			: "",
		temperamentCaution: appointment
			? getTemperamentCautionLabel(appointment.petTemperament)
			: null,
		cancellationTypeLabel: appointment?.cancellationType
			? getCancellationTypeLabel(appointment.cancellationType)
			: null,
		reminders: reminders.map((rem) => ({
			...rem,
			typeLabel: getReminderTypeLabel(rem.reminderType),
			channelLabel: getReminderChannelLabel(rem.channel),
			deliveryMeta: getReminderDeliveryStatusMeta(rem.deliveryStatus),
			createdDateLabel: formatThaiShortDate(rem.createdAt.slice(0, 10)),
		})),
		reminderType,
		setReminderType,
		reminderChannel,
		setReminderChannel,
		reminderChannelOptions,
		reminderMessage,
		setReminderMessage,
		handleSendReminder,
		handleConfirmationChange: (val: string | null) => {
			if (!appointment || !val) return;
			updateConfirmationStatus(
				appointment.appointmentId,
				val as ConfirmationStatusDto,
			);
		},
		handleConfirmBooking: () => {
			if (appointment) confirmBooking(appointment.appointmentId);
		},
		handleCheckIn: () => {
			if (appointment) openCheckInDialog(appointment.appointmentId);
		},
		handleEditBooking: () => {
			if (appointment) openEditBooking(appointment.appointmentId);
		},
		handleMarkNoShow: () => {
			if (appointment) openNoShowDialog(appointment.appointmentId);
		},
		handleCancelBooking: () => {
			if (appointment) openCancelDialog(appointment.appointmentId);
		},
		openLinkedAppointment: openDetailSheet,
		isRescheduleEditorOpen,
		setIsRescheduleEditorOpen,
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
