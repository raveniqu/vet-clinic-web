import { useCallback } from "react";
import { useAppointmentRecallContext } from "#/client/features/appointments/contexts/appointment/appointment-recall.context";
import { useAppointmentRecallItemContext } from "#/client/features/appointments/contexts/appointment/appointment-recall-item.context";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function useAppointmentRecallCard() {
	const item = useAppointmentRecallItemContext();
	const {
		openContactDialog,
		openCloseDialog,
		bookFromRecallItem,
		openLinkedAppointment,
	} = useAppointmentRecallContext();
	const { copyValue, isCopied } = useClipboardCopy<"phone">();

	const handleCopyPhone = useCallback(() => {
		if (!item.hasValidPhone) return;
		void copyValue("phone", item.rawPhone);
	}, [copyValue, item.hasValidPhone, item.rawPhone]);

	const handleOpenContact = useCallback(() => {
		openContactDialog(item);
	}, [openContactDialog, item]);

	const handleOpenClose = useCallback(() => {
		openCloseDialog(item);
	}, [openCloseDialog, item]);

	const handleBookAppointment = useCallback(() => {
		bookFromRecallItem(item);
	}, [bookFromRecallItem, item]);

	const handleOpenLinkedAppointment = useCallback(() => {
		if (item.linkedAppointmentId === null) return;
		openLinkedAppointment(item.linkedAppointmentId);
	}, [openLinkedAppointment, item.linkedAppointmentId]);

	return {
		item,
		isPhoneCopied: isCopied("phone"),
		handleCopyPhone,
		handleOpenContact,
		handleOpenClose,
		handleBookAppointment,
		handleOpenLinkedAppointment,
	};
}
