import { CheckCircle2, PhoneOff, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { useAppointmentActions } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	AppointmentConfirmationChoice,
	AppointmentDetailConfirmationFormValues,
} from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import {
	appointmentDetailConfirmationFormSchema,
	INITIAL_APPOINTMENT_DETAIL_CONFIRMATION_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import type { AppFormRadioGroupOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";

export const APPOINTMENT_DETAIL_CONFIRMATION_FORM_ID =
	"appointment-detail-confirmation-form";

export const CONFIRMATION_CHOICE_OPTIONS: readonly AppFormRadioGroupOption<
	AppointmentConfirmationChoice | ""
>[] = [
	{
		value: "CONFIRMED",
		label: "ลูกค้ายืนยันมาตามนัด",
		description: "เปลี่ยนสถานะใบนัดเป็นยืนยันนัดแล้ว พร้อมส่งเข้าตรวจเมื่อลูกค้ามาถึงคลินิก",
		icon: CheckCircle2,
		iconTone: "success",
	},
	{
		value: "NO_RESPONSE",
		label: "ติดต่อไม่ได้ / ไม่รับสาย",
		description: "คงสถานะรอยืนยันนัดไว้ เพื่อโทรติดตามซ้ำอีกครั้งก่อนถึงเวลานัด",
		icon: PhoneOff,
		iconTone: "warning",
	},
	{
		value: "DECLINED",
		label: "ลูกค้าปฏิเสธ / ขอเลื่อน",
		description: "คงสถานะรอยืนยันนัดไว้ เพื่อดำเนินการเลื่อนนัดหรือยกเลิกในขั้นตอนถัดไป",
		icon: XCircle,
		iconTone: "destructive",
	},
];

function toInitialConfirmationValues(
	status: string | undefined,
): AppointmentDetailConfirmationFormValues {
	if (
		status === "CONFIRMED" ||
		status === "NO_RESPONSE" ||
		status === "DECLINED"
	) {
		return { confirmationStatus: status };
	}
	return INITIAL_APPOINTMENT_DETAIL_CONFIRMATION_VALUES;
}

export function useAppointmentDetailConfirmationDialog() {
	const { appointment, activeDialog, closeDialog } =
		useAppointmentDetailContext();
	const { updateConfirmation, isUpdatingConfirmation } =
		useAppointmentActions();

	const isOpen = activeDialog === "confirmation" && appointment !== null;
	const appointmentRef = useRef(appointment);
	appointmentRef.current = appointment;

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_DETAIL_CONFIRMATION_VALUES,
		validators: {
			onSubmit: appointmentDetailConfirmationFormSchema,
		},
		onSubmit: async ({ value }) => {
			const current = appointmentRef.current;
			if (!current || !value.confirmationStatus) return;
			await updateConfirmation({
				appointmentId: current.appointmentId,
				confirmationStatus: value.confirmationStatus,
			});
			closeDialog();
		},
	});

	useEffect(() => {
		if (isOpen && appointment) {
			form.reset(toInitialConfirmationValues(appointment.confirmationStatus), {
				keepDefaultValues: true,
			});
			return;
		}
		if (!isOpen) {
			form.reset(INITIAL_APPOINTMENT_DETAIL_CONFIRMATION_VALUES, {
				keepDefaultValues: true,
			});
		}
	}, [appointment, form, isOpen]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen && !isUpdatingConfirmation) {
				closeDialog();
			}
		},
		[closeDialog, isUpdatingConfirmation],
	);

	return {
		isOpen,
		formId: APPOINTMENT_DETAIL_CONFIRMATION_FORM_ID,
		form,
		appointment,
		hasAutoNotificationConsent: appointment?.ownerAppointmentConsent ?? true,
		options: CONFIRMATION_CHOICE_OPTIONS,
		isPending: isUpdatingConfirmation,
		closeDialog,
		handleOpenChange,
	};
}
