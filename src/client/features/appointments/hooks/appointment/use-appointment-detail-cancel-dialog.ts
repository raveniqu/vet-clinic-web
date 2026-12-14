import { useStore } from "@tanstack/react-form";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import {
	buildReminderChannelOptions,
	CANCELLATION_TYPE_LABEL_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentActions } from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	appointmentDetailCancelFormSchema,
	INITIAL_APPOINTMENT_DETAIL_CANCEL_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import { useAppForm } from "#/client/shared/components/app-form";
import type { AppointmentCancellationTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

export const APPOINTMENT_DETAIL_CANCEL_FORM_ID =
	"appointment-detail-cancel-form";

const CANCELLATION_TYPE_ORDER: readonly AppointmentCancellationTypeDto[] = [
	"OWNER_REQUEST",
	"VET_UNAVAILABLE",
	"CLINIC_CLOSURE",
	"OTHER",
];

export const CANCEL_REASON_PRESETS = [
	"เจ้าของสัตว์แจ้งขอยกเลิกนัดหมายเนื่องจากไม่สะดวก",
	"นัดตรวจอาการดีขึ้นแล้ว จึงขอยกเลิกนัดติดตาม",
	"สัตวแพทย์ติดภารกิจฉุกเฉินและลูกค้าไม่สะดวกรับหมอท่านอื่น",
] as const;

export function useAppointmentDetailCancelDialog() {
	const { appointment, activeDialog, detailDialogPrefill, closeDialog } =
		useAppointmentDetailContext();
	const { cancelAppointment, isCancellingAppointment } =
		useAppointmentActions();

	const isOpen = activeDialog === "cancel" && appointment !== null;
	const appointmentRef = useRef(appointment);
	appointmentRef.current = appointment;
	const detailPrefillRef = useRef(detailDialogPrefill);
	detailPrefillRef.current = detailDialogPrefill;

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_DETAIL_CANCEL_VALUES,
		validators: {
			onSubmit: appointmentDetailCancelFormSchema,
		},
		onSubmit: async ({ value }) => {
			const current = appointmentRef.current;
			if (!current) return;
			await cancelAppointment({
				appointmentId: current.appointmentId,
				cancellationType: value.cancellationType,
				cancellationReason: value.cancellationReason.trim(),
				sendCancellationNotice: value.sendCancellationNotice,
				noticeChannel: value.noticeChannel,
			});
			closeDialog();
		},
	});

	useEffect(() => {
		if (!isOpen || !appointmentRef.current) {
			form.reset(INITIAL_APPOINTMENT_DETAIL_CANCEL_VALUES, {
				keepDefaultValues: true,
			});
			return;
		}
		const hasConsent = appointmentRef.current.ownerAppointmentConsent;
		const prefillCancel = detailPrefillRef.current?.prefillCancel;
		form.reset(
			{
				cancellationType: prefillCancel?.cancellationType ?? "OWNER_REQUEST",
				cancellationReason: prefillCancel?.cancellationReason ?? "",
				sendCancellationNotice: false,
				noticeChannel: hasConsent ? "LINE_OA" : "PHONE",
			},
			{ keepDefaultValues: true },
		);
	}, [form, isOpen]);

	const sendCancellationNotice = useStore(
		form.store,
		(state) => state.values.sendCancellationNotice,
	);

	const cancellationTypeOptions = useMemo(
		() =>
			CANCELLATION_TYPE_ORDER.map((type) => ({
				value: type,
				label: CANCELLATION_TYPE_LABEL_MAP[type],
			})),
		[],
	);

	const channelOptions = useMemo(
		() =>
			buildReminderChannelOptions(appointment?.ownerAppointmentConsent ?? true),
		[appointment?.ownerAppointmentConsent],
	);

	const applyPresetReason = useCallback(
		(preset: string) => {
			form.setFieldValue("cancellationReason", preset);
		},
		[form],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen && !isCancellingAppointment) {
				closeDialog();
			}
		},
		[closeDialog, isCancellingAppointment],
	);

	return {
		isOpen,
		formId: APPOINTMENT_DETAIL_CANCEL_FORM_ID,
		form,
		appointment,
		hasPdpaConsent: appointment?.ownerAppointmentConsent ?? true,
		sendCancellationNotice,
		cancellationTypeOptions,
		channelOptions,
		presets: CANCEL_REASON_PRESETS,
		isPending: isCancellingAppointment,
		applyPresetReason,
		closeDialog,
		handleOpenChange,
	};
}
