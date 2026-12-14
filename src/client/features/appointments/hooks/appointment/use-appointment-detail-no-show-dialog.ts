import { useCallback, useEffect, useRef } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { useAppointmentActions } from "#/client/features/appointments/hooks/appointment/use-appointments";
import {
	appointmentDetailNoShowFormSchema,
	INITIAL_APPOINTMENT_DETAIL_NO_SHOW_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import { useAppForm } from "#/client/shared/components/app-form";

export const APPOINTMENT_DETAIL_NO_SHOW_FORM_ID =
	"appointment-detail-no-show-form";

export const NO_SHOW_NOTE_PRESETS = [
	"เลยเวลานัดเกิน 30 นาทีและโทรติดต่อไม่รับสาย",
	"เจ้าของแจ้งไม่สะดวกมาในเวลาที่นัดไว้",
	"ติดต่อไม่ได้ทั้งโทรศัพท์และแชทคลินิก",
] as const;

export function useAppointmentDetailNoShowDialog() {
	const {
		appointment,
		linkedFollowUp,
		linkedVaccinePlan,
		activeDialog,
		closeDialog,
	} = useAppointmentDetailContext();
	const { markNoShow, isMarkingNoShow } = useAppointmentActions();

	const isOpen = activeDialog === "no-show" && appointment !== null;
	const appointmentRef = useRef(appointment);
	appointmentRef.current = appointment;

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_DETAIL_NO_SHOW_VALUES,
		validators: {
			onSubmit: appointmentDetailNoShowFormSchema,
		},
		onSubmit: async ({ value }) => {
			const current = appointmentRef.current;
			if (!current) return;
			await markNoShow({
				appointmentId: current.appointmentId,
				noShowNotes: value.noShowNotes.trim() || null,
			});
			closeDialog();
		},
	});

	useEffect(() => {
		if (!isOpen) {
			form.reset(INITIAL_APPOINTMENT_DETAIL_NO_SHOW_VALUES, {
				keepDefaultValues: true,
			});
		}
	}, [form, isOpen]);

	const applyPresetNote = useCallback(
		(preset: string) => {
			form.setFieldValue("noShowNotes", preset);
		},
		[form],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen && !isMarkingNoShow) {
				closeDialog();
			}
		},
		[closeDialog, isMarkingNoShow],
	);

	return {
		isOpen,
		formId: APPOINTMENT_DETAIL_NO_SHOW_FORM_ID,
		form,
		appointment,
		hasLinkedRecall: Boolean(linkedFollowUp || linkedVaccinePlan),
		presets: NO_SHOW_NOTE_PRESETS,
		isPending: isMarkingNoShow,
		applyPresetNote,
		closeDialog,
		handleOpenChange,
	};
}
