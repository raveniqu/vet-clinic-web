import { useCallback, useEffect, useMemo } from "react";
import { useAppointmentRecallContext } from "#/client/features/appointments/contexts/appointment/appointment-recall.context";
import { getRecallClosePresets } from "#/client/features/appointments/helpers/appointment/appointment-recall.helper";
import {
	appointmentRecallCloseFormSchema,
	INITIAL_APPOINTMENT_RECALL_CLOSE_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-recall.model";
import { useAppForm } from "#/client/shared/components/app-form";

export function useAppointmentRecallCloseDialog() {
	const { closeTarget, closeCloseDialog, submitClose, isSubmittingClose } =
		useAppointmentRecallContext();

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_RECALL_CLOSE_VALUES,
		validators: {
			onSubmit: appointmentRecallCloseFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = appointmentRecallCloseFormSchema.parse(value);
			await submitClose(parsed);
		},
	});

	useEffect(() => {
		if (!closeTarget) {
			form.reset(INITIAL_APPOINTMENT_RECALL_CLOSE_VALUES);
			return;
		}
		form.reset(INITIAL_APPOINTMENT_RECALL_CLOSE_VALUES);
	}, [closeTarget, form]);

	const presets = useMemo(
		() => getRecallClosePresets(closeTarget),
		[closeTarget],
	);

	const handleDialogOpenChange = useCallback(
		(open: boolean) => {
			if (!open && !isSubmittingClose) {
				closeCloseDialog();
			}
		},
		[closeCloseDialog, isSubmittingClose],
	);

	const handleApplyPreset = useCallback(
		(preset: string) => {
			form.setFieldValue("reason", preset);
		},
		[form],
	);

	const isCancelFollowUp = closeTarget?.kind === "CANCEL_FOLLOW_UP";

	return {
		isOpen: closeTarget !== null,
		closeTarget,
		form,
		presets,
		isSubmitting: isSubmittingClose,
		dialogTitle: isCancelFollowUp
			? "ปิดเคส / ยกเลิกการติดตามอาการ"
			: "ข้ามรอบวัคซีน / การดูแลป้องกัน",
		dialogDescription: isCancelFollowUp
			? "รายการติดตามอาการนี้จะถูกย้ายไปยังประวัติที่ปิดเคสแล้ว และจะไม่แสดงในคิวงานคงค้างอีก"
			: "แผนการดูแลรอบนี้จะถูกบันทึกสถานะเป็นข้ามรอบ พร้อมระบุเหตุผลไว้อ้างอิงในประวัติ",
		reasonFieldLabel: isCancelFollowUp
			? "เหตุผลในการปิดเคส / ยกเลิก"
			: "เหตุผลในการข้ามรอบนี้",
		submitLabel: isCancelFollowUp ? "ยืนยันปิดเคส" : "ยืนยันข้ามรอบนี้",
		handleDialogOpenChange,
		handleApplyPreset,
		closeDialog: closeCloseDialog,
	};
}
