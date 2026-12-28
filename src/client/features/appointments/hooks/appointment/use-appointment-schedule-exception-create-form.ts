import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentScheduleExceptionContext } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { buildTimeSlotMinutes } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import {
	formatIntervalRangesSummary,
	getScheduleExceptionTypesForIntent,
	resolveScheduleExceptionIntent,
	SCHEDULE_EXCEPTION_DURATION_PRESETS,
	SCHEDULE_EXCEPTION_INTENT_META_MAP,
	SCHEDULE_EXCEPTION_INTENT_OPTIONS,
	SCHEDULE_EXCEPTION_LUNCH_PRESET,
	SCHEDULE_EXCEPTION_TYPE_META_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-schedule-exception.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	AppointmentScheduleExceptionFormValues,
	ScheduleExceptionIntent,
} from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";
import {
	appointmentScheduleExceptionFormSchema,
	INITIAL_SCHEDULE_EXCEPTION_FORM_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { evaluateScheduleExceptionCandidate } from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	buildBangkokIsoDateTime,
	formatDateToIsoDate,
	formatMinutesToHhMm,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { ScheduleExceptionTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

export const APPOINTMENT_SCHEDULE_EXCEPTION_FORM_ID =
	"appointment-schedule-exception-create-form";

export function useAppointmentScheduleExceptionCreateForm() {
	const {
		isOpen,
		openOptions,
		draft,
		clearDraft,
		createScheduleException,
		isCreatingScheduleException,
		updateCreateFormFooterState,
		handleCreateSuccess,
		jumpToAppointmentDetail,
	} = useAppointmentScheduleExceptionContext();
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const {
		appointments,
		vets,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		getVetShortName,
	} = useAppointmentsBoardData();

	const [isDatePopoverOpen, setIsDatePopoverOpen] = useState(false);

	const form = useAppForm({
		defaultValues: INITIAL_SCHEDULE_EXCEPTION_FORM_VALUES,
		validators: {
			onSubmit: appointmentScheduleExceptionFormSchema,
		},
		onSubmit: async ({ value }) => {
			const vetId = Number(value.veterinarianId);
			const startMin = Number(value.startMinuteOfDay);
			const endMin = Number(value.endMinuteOfDay);
			if (!Number.isFinite(vetId) || vetId <= 0) return;
			if (!Number.isFinite(startMin) || !Number.isFinite(endMin)) return;

			const evaluationCheck = evaluateScheduleExceptionCandidate({
				veterinarianId: vetId,
				exceptionType: value.exceptionType,
				exceptionDate: value.exceptionDate,
				startMinuteOfDay: startMin,
				endMinuteOfDay: endMin,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
				appointments,
			});
			if (!evaluationCheck.canSave) return;

			try {
				const response = await createScheduleException({
					veterinarianId: vetId,
					exceptionType: value.exceptionType,
					exceptionDate: value.exceptionDate,
					startAt: buildBangkokIsoDateTime(value.exceptionDate, startMin),
					endAt: buildBangkokIsoDateTime(value.exceptionDate, endMin),
					reason: value.reason.trim() || null,
				});
				handleCreateSuccess(response.scheduleException.scheduleExceptionId);
			} catch {
				// Error toast is already emitted centrally by MutationCache (`CLI-08`)
			}
		},
	});

	const wasOpenRef = useRef(false);

	useEffect(() => {
		const isOpeningNow = isOpen && !wasOpenRef.current;
		wasOpenRef.current = isOpen;

		if (!isOpen) {
			setIsDatePopoverOpen(false);
			return;
		}
		if (!isOpeningNow) return;

		if (
			draft &&
			openOptions?.prefillStartMinute === undefined &&
			!openOptions?.prefillDate
		) {
			form.reset(draft, { keepDefaultValues: true });
			clearDraft();
			return;
		}

		const defaultVetId = openOptions?.prefillVetId ?? vets[0]?.employeeId ?? 1;
		const defaultDate = openOptions?.prefillDate ?? selectedDateParam;
		const defaultStart = openOptions?.prefillStartMinute ?? 12 * 60;
		const defaultEnd =
			openOptions?.prefillEndMinute ??
			Math.min(calendarBounds.endMinute, defaultStart + 60);
		const defaultType: ScheduleExceptionTypeDto =
			openOptions?.prefillExceptionType ??
			(openOptions?.prefillIntent === "EXTRA_OPEN"
				? "EXTRA_OPEN_SLOT"
				: "SURGERY_BLOCK");
		const defaultIntent =
			openOptions?.prefillIntent ?? resolveScheduleExceptionIntent(defaultType);

		form.reset(
			{
				intent: defaultIntent,
				exceptionType: defaultType,
				veterinarianId: String(defaultVetId),
				exceptionDate: defaultDate,
				startMinuteOfDay: String(defaultStart),
				endMinuteOfDay: String(defaultEnd),
				reason: "",
			},
			{ keepDefaultValues: true },
		);
	}, [
		calendarBounds.endMinute,
		clearDraft,
		draft,
		form,
		isOpen,
		openOptions,
		selectedDateParam,
		vets,
	]);

	const values = useStore(
		form.store,
		(state): AppointmentScheduleExceptionFormValues => ({
			intent: state.values.intent,
			exceptionType: state.values.exceptionType,
			veterinarianId: state.values.veterinarianId,
			exceptionDate: state.values.exceptionDate,
			startMinuteOfDay: state.values.startMinuteOfDay,
			endMinuteOfDay: state.values.endMinuteOfDay,
			reason: state.values.reason,
		}),
	);

	const vetIdNum = Number(values.veterinarianId) || vets[0]?.employeeId || 1;
	const startMinuteNum = Number(values.startMinuteOfDay) || 12 * 60;
	const endMinuteNum = Number(values.endMinuteOfDay) || 13 * 60;

	const evaluation = useMemo(() => {
		if (!values.exceptionDate) {
			return null;
		}
		return evaluateScheduleExceptionCandidate({
			veterinarianId: vetIdNum,
			exceptionType: values.exceptionType,
			exceptionDate: values.exceptionDate,
			startMinuteOfDay: startMinuteNum,
			endMinuteOfDay: endMinuteNum,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			scheduleExceptions,
			appointments,
		});
	}, [
		appointments,
		approvedLeaves,
		businessHours,
		closures,
		endMinuteNum,
		scheduleExceptions,
		startMinuteNum,
		values.exceptionDate,
		values.exceptionType,
		vetIdNum,
		workSchedules,
	]);

	const selectedDateObj = useMemo(
		() =>
			values.exceptionDate
				? parseIsoDateToUtcNoon(values.exceptionDate)
				: undefined,
		[values.exceptionDate],
	);

	const selectedDateLabel = useMemo(
		() =>
			values.exceptionDate
				? formatThaiShortDate(values.exceptionDate)
				: "เลือกวันที่",
		[values.exceptionDate],
	);

	const vetOptions = useMemo(
		() =>
			vets.map((vet) => ({
				value: String(vet.employeeId),
				label: vet.licenseNumber
					? `${vet.fullName} · ${vet.licenseNumber}`
					: vet.fullName,
			})),
		[vets],
	);

	const startTimeOptions = useMemo(
		() =>
			buildTimeSlotMinutes(
				calendarBounds.startMinute,
				calendarBounds.endMinute - 15,
				15,
			).map((min) => ({
				value: String(min),
				label: `${formatMinutesToHhMm(min)} น.`,
			})),
		[calendarBounds.endMinute, calendarBounds.startMinute],
	);

	const endTimeOptions = useMemo(
		() =>
			buildTimeSlotMinutes(
				calendarBounds.startMinute + 15,
				calendarBounds.endMinute,
				15,
			).map((min) => ({
				value: String(min),
				label: `${formatMinutesToHhMm(min)} น.`,
			})),
		[calendarBounds.endMinute, calendarBounds.startMinute],
	);

	const blockTypeOptions = useMemo(
		() =>
			getScheduleExceptionTypesForIntent("BLOCK").map(
				(type) => SCHEDULE_EXCEPTION_TYPE_META_MAP[type],
			),
		[],
	);

	const handleIntentSelect = useCallback(
		(nextIntent: ScheduleExceptionIntent) => {
			if (nextIntent !== "BLOCK" && nextIntent !== "EXTRA_OPEN") return;
			form.setFieldValue("intent", nextIntent);
			if (nextIntent === "EXTRA_OPEN") {
				form.setFieldValue("exceptionType", "EXTRA_OPEN_SLOT");
			} else if (values.exceptionType === "EXTRA_OPEN_SLOT") {
				form.setFieldValue("exceptionType", "SURGERY_BLOCK");
			}
		},
		[form, values.exceptionType],
	);

	const handleSelectExceptionType = useCallback(
		(nextType: ScheduleExceptionTypeDto) => {
			form.setFieldValue("intent", resolveScheduleExceptionIntent(nextType));
			form.setFieldValue("exceptionType", nextType);
		},
		[form],
	);

	const handleDateSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			form.setFieldValue("exceptionDate", formatDateToIsoDate(date));
			setIsDatePopoverOpen(false);
		},
		[form],
	);

	const handleStartMinuteChange = useCallback(
		({ value: nextStartStr }: { value: string }) => {
			const nextStart = Number(nextStartStr);
			if (!Number.isFinite(nextStart)) return;
			const currentDuration = Math.max(15, endMinuteNum - startMinuteNum);
			const nextEnd = Math.min(
				calendarBounds.endMinute,
				nextStart + currentDuration,
			);
			form.setFieldValue("endMinuteOfDay", String(nextEnd));
		},
		[calendarBounds.endMinute, endMinuteNum, form, startMinuteNum],
	);

	const applyDurationPreset = useCallback(
		(minutes: number) => {
			const nextEnd = Math.min(
				calendarBounds.endMinute,
				startMinuteNum + minutes,
			);
			form.setFieldValue("endMinuteOfDay", String(nextEnd));
		},
		[calendarBounds.endMinute, form, startMinuteNum],
	);

	const applyLunchPreset = useCallback(() => {
		form.setFieldValue("intent", "BLOCK");
		form.setFieldValue(
			"exceptionType",
			SCHEDULE_EXCEPTION_LUNCH_PRESET.exceptionType,
		);
		form.setFieldValue(
			"startMinuteOfDay",
			String(SCHEDULE_EXCEPTION_LUNCH_PRESET.startMinute),
		);
		form.setFieldValue(
			"endMinuteOfDay",
			String(SCHEDULE_EXCEPTION_LUNCH_PRESET.endMinute),
		);
		if (!values.reason.trim()) {
			form.setFieldValue("reason", "พักรับประทานอาหารกลางวัน");
		}
	}, [form, values.reason]);

	const handleOpenCollidingAppointment = useCallback(
		(appointmentId: number) => {
			jumpToAppointmentDetail(appointmentId, values);
		},
		[jumpToAppointmentDetail, values],
	);

	const activeDurationMinutes = endMinuteNum - startMinuteNum;
	const intentMeta = SCHEDULE_EXCEPTION_INTENT_META_MAP[values.intent];
	const typeMeta = SCHEDULE_EXCEPTION_TYPE_META_MAP[values.exceptionType];
	const submitButtonLabel =
		values.intent === "EXTRA_OPEN" ? "บันทึกเปิดรับนัดพิเศษ" : "บันทึกช่วงกันเวลา";
	const isBlockedByRules = evaluation !== null && !evaluation.canSave;

	useEffect(() => {
		updateCreateFormFooterState({
			isBlocked: isBlockedByRules,
			submitLabel: submitButtonLabel,
		});
	}, [isBlockedByRules, submitButtonLabel, updateCreateFormFooterState]);

	const scheduleContextSummary = useMemo(() => {
		if (!evaluation) {
			return {
				vetShortName: getVetShortName(vetIdNum),
				businessHoursLabel: "—",
				dutyLabel: "—",
			};
		}
		return {
			vetShortName: getVetShortName(vetIdNum),
			businessHoursLabel:
				businessHours === undefined
					? "ไม่สามารถโหลดเวลาทำการได้"
					: formatIntervalRangesSummary(
							evaluation.businessIntervals,
							"ปิดทำการ (วันหยุดประจำสัปดาห์)",
						),
			dutyLabel: formatIntervalRangesSummary(
				evaluation.dutyIntervals,
				"ไม่มีตารางเวรปกติในวันนี้",
			),
		};
	}, [businessHours, evaluation, getVetShortName, vetIdNum]);

	return {
		formId: APPOINTMENT_SCHEDULE_EXCEPTION_FORM_ID,
		form,
		intent: values.intent,
		intentMeta,
		intentOptions: SCHEDULE_EXCEPTION_INTENT_OPTIONS,
		exceptionType: values.exceptionType,
		typeMeta,
		blockTypeOptions,
		vetOptions,
		selectedDateObj,
		selectedDateLabel,
		isDatePopoverOpen,
		setIsDatePopoverOpen,
		startTimeOptions,
		endTimeOptions,
		activeDurationMinutes,
		durationPresets: SCHEDULE_EXCEPTION_DURATION_PRESETS,
		lunchPresetLabel: SCHEDULE_EXCEPTION_LUNCH_PRESET.label,
		scheduleContextSummary,
		evaluation,
		isSubmitting: isCreatingScheduleException,
		submitButtonLabel,
		handleIntentSelect,
		handleSelectExceptionType,
		handleDateSelect,
		handleStartMinuteChange,
		applyDurationPreset,
		applyLunchPreset,
		handleOpenCollidingAppointment,
	};
}
