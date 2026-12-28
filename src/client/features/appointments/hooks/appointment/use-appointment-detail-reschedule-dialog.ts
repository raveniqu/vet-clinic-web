import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import {
	buildTimeSlotMinutes,
	formatThaiTimeRangeFromIsos,
} from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { buildReminderChannelOptions } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	useAppointmentActions,
	useAppointmentsBoardData,
} from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	appointmentDetailRescheduleFormSchema,
	INITIAL_APPOINTMENT_DETAIL_RESCHEDULE_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import {
	formatVeterinarianFieldValue,
	parseVeterinarianFieldValue,
} from "#/client/features/appointments/models/appointment/appointment-new-form.model";
import { useAppForm } from "#/client/shared/components/app-form";
import {
	evaluateSlotAvailability,
	findNextAvailableSlots,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	buildBangkokIsoDateTime,
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export const APPOINTMENT_DETAIL_RESCHEDULE_FORM_ID =
	"appointment-detail-reschedule-form";

const STANDARD_DURATION_MINUTES = [15, 30, 45, 60, 75, 90, 120] as const;

function formatCalendarDateToIso(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

export function useAppointmentDetailRescheduleDialog() {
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
		completeRescheduleDialog,
	} = useAppointmentDetailContext();
	const { calendarBounds } = useAppointmentsBoardData();
	const { rescheduleAppointment, isReschedulingAppointment } =
		useAppointmentActions();

	const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);

	const isOpen = activeDialog === "reschedule" && appointment !== null;
	const appointmentRef = useRef(appointment);
	appointmentRef.current = appointment;
	const detailPrefillRef = useRef(detailDialogPrefill);
	detailPrefillRef.current = detailDialogPrefill;

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_DETAIL_RESCHEDULE_VALUES,
		validators: {
			onSubmit: appointmentDetailRescheduleFormSchema,
		},
		onSubmit: async ({ value }) => {
			const current = appointmentRef.current;
			if (!current) return;

			const startMinute = Number(value.newStartMinuteOfDay) || 9 * 60;
			const durationMinute = Number(value.durationMinutes) || 30;
			const newVetId = parseVeterinarianFieldValue(value.newVeterinarianId);

			const response = await rescheduleAppointment({
				appointmentId: current.appointmentId,
				newAppointmentDate: value.newAppointmentDate,
				newScheduledStartAt: buildBangkokIsoDateTime(
					value.newAppointmentDate,
					startMinute,
				),
				newScheduledEndAt: buildBangkokIsoDateTime(
					value.newAppointmentDate,
					startMinute + durationMinute,
				),
				newVeterinarianId: newVetId,
				rescheduleNotes: value.rescheduleNotes.trim() || null,
				resetConfirmationToPending: value.resetConfirmationToPending,
				sendReminderUpdate: current.ownerAppointmentConsent
					? value.sendReminderUpdate
					: false,
				reminderChannel: current.ownerAppointmentConsent
					? value.reminderChannel
					: "PHONE",
			});

			completeRescheduleDialog(response.appointment.appointmentId);
		},
	});

	useEffect(() => {
		if (!isOpen || !appointmentRef.current) {
			setIsDatePopoverOpen(false);
			form.reset(INITIAL_APPOINTMENT_DETAIL_RESCHEDULE_VALUES, {
				keepDefaultValues: true,
			});
			return;
		}
		const current = appointmentRef.current;
		const startMin = getBangkokMinuteOfDay(current.scheduledStartAt) ?? 9 * 60;
		const endMin =
			getBangkokMinuteOfDay(current.scheduledEndAt) ?? startMin + 30;
		const durationMin = Math.max(15, endMin - startMin);

		form.reset(
			{
				newAppointmentDate: current.appointmentDate,
				newStartMinuteOfDay: String(startMin),
				durationMinutes: String(durationMin),
				newVeterinarianId: formatVeterinarianFieldValue(current.veterinarianId),
				resetConfirmationToPending: true,
				sendReminderUpdate: false,
				reminderChannel: current.ownerAppointmentConsent ? "LINE_OA" : "PHONE",
				rescheduleNotes: detailPrefillRef.current?.prefillRescheduleNotes ?? "",
			},
			{ keepDefaultValues: true },
		);
	}, [form, isOpen]);

	const watched = useStore(form.store, (state) => ({
		newAppointmentDate: state.values.newAppointmentDate,
		newStartMinuteOfDay: state.values.newStartMinuteOfDay,
		durationMinutes: state.values.durationMinutes,
		newVeterinarianId: state.values.newVeterinarianId,
		sendReminderUpdate: state.values.sendReminderUpdate,
	}));

	const startMinuteNum = Number(watched.newStartMinuteOfDay) || 9 * 60;
	const durationNum = Number(watched.durationMinutes) || 30;
	const vetIdNum = parseVeterinarianFieldValue(watched.newVeterinarianId);

	const selectedDateObject = useMemo(
		() =>
			watched.newAppointmentDate
				? (parseIsoDateToUtcNoon(watched.newAppointmentDate) ?? undefined)
				: undefined,
		[watched.newAppointmentDate],
	);

	const selectedDateLabel = useMemo(
		() =>
			watched.newAppointmentDate
				? formatThaiShortDate(watched.newAppointmentDate)
				: "เลือกวันที่",
		[watched.newAppointmentDate],
	);

	const durationOptions = useMemo(() => {
		const values = STANDARD_DURATION_MINUTES.includes(
			durationNum as (typeof STANDARD_DURATION_MINUTES)[number],
		)
			? [...STANDARD_DURATION_MINUTES]
			: [...STANDARD_DURATION_MINUTES, durationNum].sort((a, b) => a - b);
		return values.map((minutes) => ({
			value: String(minutes),
			label: `${minutes} นาที`,
		}));
	}, [durationNum]);

	const timeSlotOptions = useMemo(() => {
		const slots = buildTimeSlotMinutes(
			calendarBounds.startMinute,
			calendarBounds.endMinute - Math.min(durationNum, 60),
			15,
		);
		return slots.map((min) => ({
			value: String(min),
			label: `${formatMinutesToHhMm(min)} น.`,
		}));
	}, [calendarBounds.endMinute, calendarBounds.startMinute, durationNum]);

	const vetOptions = useMemo(
		() => [
			{ value: "UNASSIGNED", label: "ไม่ระบุสัตวแพทย์ (จัดคิวรอหมอว่าง)" },
			...vets.map((vet) => ({
				value: String(vet.employeeId),
				label: vet.licenseNumber
					? `${vet.fullName} · ${vet.licenseNumber}`
					: vet.fullName,
			})),
		],
		[vets],
	);

	const slotEvaluation = useMemo(() => {
		if (!appointment || !watched.newAppointmentDate) {
			return { isAvailable: true, hardConflicts: [], advisories: [] };
		}
		return evaluateSlotAvailability({
			appointmentDate: watched.newAppointmentDate,
			startMinuteOfDay: startMinuteNum,
			endMinuteOfDay: startMinuteNum + durationNum,
			veterinarianId: vetIdNum,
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
	}, [
		appointment,
		appointments,
		approvedLeaves,
		businessHours,
		closures,
		durationNum,
		scheduleExceptions,
		startMinuteNum,
		vetIdNum,
		watched.newAppointmentDate,
		workSchedules,
	]);

	const suggestedSlots = useMemo(() => {
		if (!appointment || !watched.newAppointmentDate) return [];
		if (slotEvaluation.isAvailable) return [];

		const slots = findNextAvailableSlots({
			appointmentDate: watched.newAppointmentDate,
			fromMinuteOfDay: calendarBounds.startMinute,
			startBoundMinute: calendarBounds.startMinute,
			endBoundMinute: calendarBounds.endMinute,
			durationMinutes: durationNum,
			veterinarianId: vetIdNum,
			petId: appointment.petId,
			petStatus: appointment.petStatus,
			appointmentType: appointment.appointmentType,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			scheduleExceptions,
			appointments,
			limit: 4,
		});

		return slots.map((slot) => ({
			startMinuteOfDay: slot.startMinuteOfDay,
			label: `${formatMinutesToHhMm(slot.startMinuteOfDay)}–${formatMinutesToHhMm(slot.endMinuteOfDay)} น.`,
		}));
	}, [
		appointment,
		appointments,
		approvedLeaves,
		businessHours,
		calendarBounds.endMinute,
		calendarBounds.startMinute,
		closures,
		durationNum,
		scheduleExceptions,
		slotEvaluation.isAvailable,
		vetIdNum,
		watched.newAppointmentDate,
		workSchedules,
	]);

	const channelOptions = useMemo(
		() =>
			buildReminderChannelOptions(appointment?.ownerAppointmentConsent ?? true),
		[appointment?.ownerAppointmentConsent],
	);

	const handleSelectCalendarDate = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			form.setFieldValue("newAppointmentDate", formatCalendarDateToIso(date));
			setIsDatePopoverOpen(false);
		},
		[form],
	);

	const applySuggestedStartMinute = useCallback(
		(startMin: number) => {
			form.setFieldValue("newStartMinuteOfDay", String(startMin));
		},
		[form],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen && !isReschedulingAppointment) {
				closeDialog();
			}
		},
		[closeDialog, isReschedulingAppointment],
	);

	const currentSlotSummary = appointment
		? `${formatThaiShortDate(appointment.appointmentDate)} · ${formatThaiTimeRangeFromIsos(appointment.scheduledStartAt, appointment.scheduledEndAt)} (${getVetShortName(appointment.veterinarianId)})`
		: "";

	return {
		isOpen,
		formId: APPOINTMENT_DETAIL_RESCHEDULE_FORM_ID,
		form,
		appointment,
		currentSlotSummary,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		selectedDateObject,
		selectedDateLabel,
		timeSlotOptions,
		durationOptions,
		vetOptions,
		slotEvaluation,
		suggestedSlots,
		hasPdpaConsent: appointment?.ownerAppointmentConsent ?? true,
		sendReminderUpdate: watched.sendReminderUpdate,
		channelOptions,
		isPending: isReschedulingAppointment,
		handleSelectCalendarDate,
		applySuggestedStartMinute,
		closeDialog,
		handleOpenChange,
	};
}
