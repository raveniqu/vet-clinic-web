import { useCallback, useMemo, useState } from "react";
import type { SuggestedSlotOption } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { buildTimeSlotMinutes } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	formatVeterinarianFieldValue,
	parseVeterinarianFieldValue,
} from "#/client/features/appointments/models/appointment/appointment-new-form.model";
import { evaluateSlotAvailability } from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	formatDateToIsoDate,
	formatMinutesToHhMm,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import {
	useFormFieldError,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";

const BASE_DURATION_OPTIONS = [15, 30, 45, 60, 90, 120] as const;

export function useAppointmentNewFieldDateTime() {
	const { open } = useAppointmentNewSheetContext();
	const {
		form,
		setFieldValue,
		setMultipleFields,
		setDurationManuallyEdited,
		slotEvaluation,
		nextAvailableSlots,
		clearFieldError,
	} = useAppointmentNewBookingContext();
	const {
		appointments,
		vets,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	} = useAppointmentsBoardData();

	const values = useFormValues(form, [
		"petId",
		"selectedPatient",
		"appointmentType",
		"appointmentDate",
		"startMinuteOfDay",
		"durationMinutes",
		"veterinarianId",
	] as const);

	const scheduleFieldError =
		useFormFieldError(form, "startMinuteOfDay") ?? null;

	const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);

	const startMinuteNum = Number(values.startMinuteOfDay) || 9 * 60;
	const durationMinutesNum = Number(values.durationMinutes) || 30;
	const vetIdNum = parseVeterinarianFieldValue(values.veterinarianId);

	const selectedDateObj = useMemo(
		() =>
			values.appointmentDate
				? parseIsoDateToUtcNoon(values.appointmentDate)
				: undefined,
		[values.appointmentDate],
	);

	const formattedDateLabel = useMemo(
		() =>
			values.appointmentDate ? formatThaiShortDate(values.appointmentDate) : "",
		[values.appointmentDate],
	);

	const startTimeOptions = useMemo(() => {
		return buildTimeSlotMinutes(
			calendarBounds.startMinute,
			calendarBounds.endMinute - 15,
			15,
		).map((min) => {
			const timeLabel = `${formatMinutesToHhMm(min)} น.`;
			if (!open || !values.appointmentDate) {
				return { value: String(min), label: timeLabel, disabled: false };
			}
			const evalSlot = evaluateSlotAvailability({
				appointmentDate: values.appointmentDate,
				startMinuteOfDay: min,
				endMinuteOfDay: min + durationMinutesNum,
				veterinarianId: vetIdNum,
				petId: values.petId,
				petStatus: values.selectedPatient?.petStatus ?? null,
				appointmentType: values.appointmentType,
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
		});
	}, [
		appointments,
		approvedLeaves,
		businessHours,
		calendarBounds.endMinute,
		calendarBounds.startMinute,
		closures,
		durationMinutesNum,
		open,
		scheduleExceptions,
		values.appointmentDate,
		values.appointmentType,
		values.petId,
		values.selectedPatient?.petStatus,
		vetIdNum,
		workSchedules,
	]);

	const durationOptions = useMemo(() => {
		const opts = new Set<number>(BASE_DURATION_OPTIONS);
		if (durationMinutesNum > 0) {
			opts.add(durationMinutesNum);
		}
		return Array.from(opts)
			.sort((a, b) => a - b)
			.map((mins) => ({
				value: String(mins),
				label: `${mins} นาที`,
			}));
	}, [durationMinutesNum]);

	const vetOptions = useMemo(
		() => [
			{
				value: "UNASSIGNED",
				label: "ยังไม่ระบุสัตวแพทย์",
				disabled: false,
			},
			...vets.map((vet) => {
				const baseLabel = vet.licenseNumber
					? `${vet.fullName} (${vet.licenseNumber})`
					: vet.fullName;
				if (!open || !values.appointmentDate) {
					return {
						value: String(vet.employeeId),
						label: baseLabel,
						disabled: false,
					};
				}
				const evalVet = evaluateSlotAvailability({
					appointmentDate: values.appointmentDate,
					startMinuteOfDay: startMinuteNum,
					endMinuteOfDay: startMinuteNum + durationMinutesNum,
					veterinarianId: vet.employeeId,
					petId: values.petId,
					petStatus: values.selectedPatient?.petStatus ?? null,
					appointmentType: values.appointmentType,
					businessHours,
					closures,
					workSchedules,
					approvedLeaves,
					scheduleExceptions,
					appointments,
				});
				return {
					value: String(vet.employeeId),
					label: evalVet.isAvailable ? baseLabel : `${baseLabel} (ไม่ว่าง)`,
					disabled: false,
				};
			}),
		],
		[
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			durationMinutesNum,
			open,
			scheduleExceptions,
			startMinuteNum,
			values.appointmentDate,
			values.appointmentType,
			values.petId,
			values.selectedPatient?.petStatus,
			vets,
			workSchedules,
		],
	);

	const handleDateSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) {
				setIsDatePopoverOpen(false);
				return;
			}
			const nextIso = formatDateToIsoDate(date);
			clearFieldError("startMinuteOfDay");
			setFieldValue("appointmentDate", nextIso);
			setIsDatePopoverOpen(false);
		},
		[clearFieldError, setFieldValue],
	);

	const handleScheduleFieldEdited = useCallback(() => {
		clearFieldError("startMinuteOfDay");
	}, [clearFieldError]);

	const handleDurationFieldEdited = useCallback(() => {
		clearFieldError("startMinuteOfDay");
		setDurationManuallyEdited(true);
	}, [clearFieldError, setDurationManuallyEdited]);

	const handleApplySuggestedSlot = useCallback(
		(suggestion: SuggestedSlotOption) => {
			clearFieldError("startMinuteOfDay");
			setMultipleFields({
				appointmentDate: suggestion.appointmentDate,
				startMinuteOfDay: String(suggestion.startMinuteOfDay),
				veterinarianId: formatVeterinarianFieldValue(suggestion.veterinarianId),
			});
		},
		[clearFieldError, setMultipleFields],
	);

	const endTimeLabel = values.appointmentDate
		? `${formatMinutesToHhMm(startMinuteNum + durationMinutesNum)} น.`
		: "";

	return {
		hasDraft: open,
		form,
		selectedDateObj,
		formattedDateLabel,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		handleDateSelect,
		startTimeOptions,
		durationOptions,
		endTimeLabel,
		vetOptions,
		slotEvaluation,
		nextAvailableSlots,
		handleApplySuggestedSlot,
		handleScheduleFieldEdited,
		handleDurationFieldEdited,
		scheduleFieldError,
	};
}
