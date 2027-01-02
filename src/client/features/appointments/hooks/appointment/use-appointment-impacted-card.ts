import { useCallback } from "react";
import { useAppointmentImpactedContext } from "#/client/features/appointments/contexts/appointment/appointment-impacted.context";
import { useAppointmentImpactedItemContext } from "#/client/features/appointments/contexts/appointment/appointment-impacted-item.context";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";

export function useAppointmentImpactedCard() {
	const item = useAppointmentImpactedItemContext();
	const { openOverview, openQuickReschedule, openQuickCancel } =
		useAppointmentImpactedContext();
	const { copyValue, isCopied } = useClipboardCopy<"phone">();

	const handleCopyPhone = useCallback(() => {
		void copyValue("phone", item.rawPhone);
	}, [copyValue, item.rawPhone]);

	const handleOpenOverview = useCallback(() => {
		openOverview(item.appointmentId);
	}, [item.appointmentId, openOverview]);

	const handleReschedule = useCallback(() => {
		openQuickReschedule(item.raw);
	}, [item.raw, openQuickReschedule]);

	const handleCancel = useCallback(() => {
		openQuickCancel(item.raw);
	}, [item.raw, openQuickCancel]);

	return {
		item,
		isPhoneCopied: isCopied("phone"),
		handleCopyPhone,
		handleOpenOverview,
		handleReschedule,
		handleCancel,
	};
}
