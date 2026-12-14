import { useCallback, useEffect, useMemo } from "react";
import { useAppointmentRecallContext } from "#/client/features/appointments/contexts/appointment/appointment-recall.context";
import { getRecallContactPresets } from "#/client/features/appointments/helpers/appointment/appointment-recall.helper";
import {
	appointmentRecallContactFormSchema,
	INITIAL_APPOINTMENT_RECALL_CONTACT_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-recall.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function useAppointmentRecallContactDialog() {
	const {
		contactTarget,
		closeContactDialog,
		submitContact,
		isSubmittingContact,
	} = useAppointmentRecallContext();
	const { copyValue, isCopied } = useClipboardCopy<"phone">();

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_RECALL_CONTACT_VALUES,
		validators: {
			onSubmit: appointmentRecallContactFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = appointmentRecallContactFormSchema.parse(value);
			await submitContact(parsed);
		},
	});

	useEffect(() => {
		if (!contactTarget) {
			form.reset(INITIAL_APPOINTMENT_RECALL_CONTACT_VALUES);
			return;
		}
		form.reset({
			note: "",
			markAsCompleted:
				contactTarget.kind === "FOLLOW_UP"
					? contactTarget.defaultMarkCompleted
					: false,
		});
	}, [contactTarget, form]);

	const presets = useMemo(
		() => getRecallContactPresets(contactTarget),
		[contactTarget],
	);

	const handleDialogOpenChange = useCallback(
		(open: boolean) => {
			if (!open && !isSubmittingContact) {
				closeContactDialog();
			}
		},
		[closeContactDialog, isSubmittingContact],
	);

	const handleApplyPreset = useCallback(
		(preset: string) => {
			form.setFieldValue("note", preset);
		},
		[form],
	);

	const handleCopyPhone = useCallback(() => {
		if (
			!contactTarget?.formattedPhone ||
			contactTarget.formattedPhone === "-"
		) {
			return;
		}
		void copyValue("phone", contactTarget.formattedPhone.replace(/\D/g, ""));
	}, [contactTarget, copyValue]);

	const handleToggleCompleted = useCallback(
		(checked: boolean) => {
			form.setFieldValue("markAsCompleted", checked);
		},
		[form],
	);

	return {
		isOpen: contactTarget !== null,
		contactTarget,
		form,
		presets,
		isPhoneCopied: isCopied("phone"),
		isSubmitting: isSubmittingContact,
		handleDialogOpenChange,
		handleApplyPreset,
		handleCopyPhone,
		handleToggleCompleted,
		closeDialog: closeContactDialog,
	};
}
