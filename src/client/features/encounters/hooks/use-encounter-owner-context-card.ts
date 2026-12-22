import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { useClipboardCopy } from "#/client/shared/hooks/use-clipboard-copy";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { formatEncounterStartedLabel } from "../helpers/encounter-detail-labels.helper";

export function useEncounterOwnerContextCard() {
	const { merged } = useEncounterDetailContext();
	const { encounter } = merged.detail;
	const { linkedAppointment, queueEntry } = merged;
	const { copyValue, isCopied } = useClipboardCopy<"ownerPhone">();

	const formattedPhone = encounter.ownerPhone
		? formatPhoneNumber(encounter.ownerPhone)
		: "ไม่ระบุเบอร์โทร";

	const copyOwnerPhone = () => {
		if (!encounter.ownerPhone) return;
		void copyValue("ownerPhone", encounter.ownerPhone);
	};

	const appointmentTimeLabel = linkedAppointment
		? formatEncounterStartedLabel(linkedAppointment.scheduledStartAt)
		: null;

	return {
		encounter,
		formattedPhone,
		hasPhone: Boolean(encounter.ownerPhone?.trim()),
		canNavigateOwnerProfile: merged.canNavigateOwnerProfile,
		hasIncompleteEmergencyProfile: merged.hasIncompleteEmergencyProfile,
		queueEntry,
		linkedAppointment,
		appointmentTimeLabel,
		isPhoneCopied: isCopied("ownerPhone"),
		copyOwnerPhone,
	};
}
