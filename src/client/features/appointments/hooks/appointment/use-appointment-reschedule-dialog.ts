import type { FormValidateFn } from "@tanstack/react-form";
import { useSelector } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppointmentDndContext } from "#/client/features/appointments/contexts/appointment/appointment-dnd.context";
import { REMINDER_CHANNEL_LABEL_MAP } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	useAppointmentActions,
	useAppointmentsBoardData,
} from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { AppointmentRescheduleFormValues } from "#/client/features/appointments/models/appointment/appointment-new-form.model";
import {
	appointmentRescheduleFormSchema,
	INITIAL_APPOINTMENT_RESCHEDULE_FORM_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-new-form.model";
import type { AppFormApi } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";
import {
	buildBangkokIsoDateTime,
	formatMinutesToHhMm,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { createStepFormSubmitValidator } from "#/client/shared/hooks/use-multi-step-form";
import { appointmentReminderChannelSchema } from "#/shared/schemas/appointments/appointment-enums.schema";

export const APPOINTMENT_RESCHEDULE_FORM_ID = "appointment-reschedule-form";

export function useAppointmentRescheduleDialog() {
	const { pendingReschedule, closeRescheduleDialog } =
		useAppointmentDndContext();
	const { getVetShortName } = useAppointmentsBoardData();
	const { rescheduleAppointment, isReschedulingAppointment } =
		useAppointmentActions();

	const submitHandlerRef = useRef<
		((values: AppointmentRescheduleFormValues) => Promise<void>) | null
	>(null);

	const validateOnSubmit = useMemo(
		() => createStepFormSubmitValidator(appointmentRescheduleFormSchema),
		[],
	);

	const form = useAppForm<
		AppointmentRescheduleFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<AppointmentRescheduleFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: INITIAL_APPOINTMENT_RESCHEDULE_FORM_VALUES,
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmit: async ({ value }) => {
			await submitHandlerRef.current?.(value);
		},
	});

	useEffect(() => {
		if (!pendingReschedule) {
			form.reset(INITIAL_APPOINTMENT_RESCHEDULE_FORM_VALUES, {
				keepDefaultValues: true,
			});
			return;
		}
		form.reset(
			{
				resetConfirmationToPending: pendingReschedule.wasConfirmed,
				sendReminderUpdate: false,
				reminderChannel: pendingReschedule.hasConsent ? "LINE_OA" : "PHONE",
				rescheduleNotes: "",
			},
			{ keepDefaultValues: true },
		);
	}, [form, pendingReschedule]);

	const sendReminderUpdate = useSelector(
		form.store,
		(state) => state.values.sendReminderUpdate,
	);

	const channelOptions = useMemo(
		() =>
			appointmentReminderChannelSchema.options.map((channel) => {
				const requiresConsent = channel !== "PHONE";
				const blocked =
					requiresConsent && !(pendingReschedule?.hasConsent ?? true);
				return {
					value: channel,
					label: blocked
						? `${REMINDER_CHANNEL_LABEL_MAP[channel]} (ไม่ยินยอม PDPA)`
						: REMINDER_CHANNEL_LABEL_MAP[channel],
					disabled: blocked,
				};
			}),
		[pendingReschedule?.hasConsent],
	);

	const oldScheduleLabel = pendingReschedule
		? `${formatThaiShortDate(pendingReschedule.originalDate)} ${formatMinutesToHhMm(pendingReschedule.originalStartMinute)} - ${formatMinutesToHhMm(pendingReschedule.originalEndMinute)} น.`
		: "";

	const newScheduleLabel = pendingReschedule
		? `${formatThaiShortDate(pendingReschedule.newDate)} ${formatMinutesToHhMm(pendingReschedule.newStartMinute)} - ${formatMinutesToHhMm(pendingReschedule.newEndMinute)} น.`
		: "";

	const oldVetName = pendingReschedule
		? getVetShortName(pendingReschedule.originalVeterinarianId)
		: "";

	const newVetName = pendingReschedule
		? getVetShortName(pendingReschedule.newVeterinarianId)
		: "";

	submitHandlerRef.current = async (values) => {
		if (!pendingReschedule || isReschedulingAppointment) return;

		const newScheduledStartAt = buildBangkokIsoDateTime(
			pendingReschedule.newDate,
			pendingReschedule.newStartMinute,
		);
		const newScheduledEndAt = buildBangkokIsoDateTime(
			pendingReschedule.newDate,
			pendingReschedule.newEndMinute,
		);

		const response = await rescheduleAppointment({
			appointmentId: pendingReschedule.appointmentId,
			newAppointmentDate: pendingReschedule.newDate,
			newScheduledStartAt,
			newScheduledEndAt,
			newVeterinarianId: pendingReschedule.newVeterinarianId,
			rescheduleNotes: values.rescheduleNotes.trim() || null,
			resetConfirmationToPending: values.resetConfirmationToPending,
			sendReminderUpdate: values.sendReminderUpdate,
			reminderChannel: pendingReschedule.hasConsent
				? values.reminderChannel
				: "PHONE",
		});

		if (response) {
			closeRescheduleDialog();
		}
	};

	const handleSubmit = useCallback(() => {
		void form.handleSubmit();
	}, [form]);

	return {
		formId: APPOINTMENT_RESCHEDULE_FORM_ID,
		form: form as AppFormApi<
			AppointmentRescheduleFormValues,
			FormValidateFn<AppointmentRescheduleFormValues>
		>,
		isOpen: pendingReschedule !== null,
		pendingReschedule,
		isRescheduling: isReschedulingAppointment,
		closeDialog: closeRescheduleDialog,
		hasPdpaConsent: pendingReschedule?.hasConsent ?? true,
		oldScheduleLabel,
		newScheduleLabel,
		oldVetName,
		newVetName,
		sendReminderUpdate,
		channelOptions,
		handleSubmit,
	};
}
