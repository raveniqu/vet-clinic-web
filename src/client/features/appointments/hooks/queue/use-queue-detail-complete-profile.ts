import { useCallback } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { isMockSeedEmergencyEntry } from "#/client/features/appointments/helpers/queue/queue-form-mapper.helper";
import { useOwnerFormContext } from "#/client/features/owners/contexts/owner-form.context";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import { useQueueActions } from "./use-queues";

export function useQueueDetailCompleteProfile() {
	const { selectedEntry } = useQueueDetailContext();
	const { openEdit } = useOwnerFormContext();
	const { completeEmergencyProfile, isCompletingEmergencyProfile } =
		useQueueActions({
			suppressCompleteProfileToast: true,
		});

	const isEmergencyMinimal =
		selectedEntry?.registrationCompleteness === "EMERGENCY_MINIMAL";
	const isMockSeed = Boolean(
		selectedEntry && isMockSeedEmergencyEntry(selectedEntry),
	);

	const handleCompleteProfile = useCallback(() => {
		if (!selectedEntry) return;

		if (isMockSeed) {
			void completeEmergencyProfile({
				queueEntryId: selectedEntry.queueEntryId,
				ownerId: selectedEntry.ownerId,
				petId: selectedEntry.petId,
			}).then(() => {
				toast.add({
					description:
						"อัปเดตสถานะข้อมูลจำลอง Q-002 ในบอร์ดตัวอย่างแล้ว (ไม่มีรายการในฐานข้อมูลจริง)",
					type: "info",
				});
			});
			return;
		}

		openEdit(selectedEntry.ownerId);
	}, [completeEmergencyProfile, isMockSeed, openEdit, selectedEntry]);

	return {
		shouldRender: Boolean(selectedEntry && isEmergencyMinimal),
		petName: selectedEntry?.petName ?? "",
		ownerName: selectedEntry?.ownerName ?? "",
		ownerPhoneLabel: selectedEntry
			? formatPhoneNumber(selectedEntry.ownerPhone)
			: "",
		isMockSeed,
		isPending: isCompletingEmergencyProfile,
		handleCompleteProfile,
	};
}
