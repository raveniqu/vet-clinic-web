import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { getOwnerByIdQuery } from "#/client/caches/owners/queries/get-owner-by-id.query";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { isSyntheticMockOwner } from "#/client/features/appointments/helpers/mock-patient-guard.helper";
import { useOwnerFormContext } from "#/client/features/owners/contexts/owner-form.context";
import { usePetFormContext } from "#/client/features/pets/contexts/pet-form.context";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { isIncompleteEmergencyOwner } from "#/client/shared/helpers/owner-display.helper";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import { useQueueActions } from "./use-queues";

export function useQueueDetailCompleteProfile() {
	const queryClient = useQueryClient();
	const { selectedEntry } = useQueueDetailContext();
	const { openEdit: openOwnerEdit } = useOwnerFormContext();
	const { openEdit: openPetEdit } = usePetFormContext();
	const { isCompletingEmergencyProfile } = useQueueActions({
		suppressCompleteProfileToast: true,
	});
	const [isResolvingOwnerStep, setIsResolvingOwnerStep] = useState(false);

	const isEmergencyMinimal =
		selectedEntry?.registrationCompleteness === "EMERGENCY_MINIMAL";
	const isSyntheticOwner = isSyntheticMockOwner({
		ownerId: selectedEntry?.ownerId,
		ownerCode: selectedEntry?.ownerCode,
	});
	const shouldRender = Boolean(selectedEntry && isEmergencyMinimal);

	const ownerQuery = useQuery({
		...getOwnerByIdQuery(selectedEntry?.ownerId ?? 0),
		enabled: Boolean(
			shouldRender &&
				selectedEntry &&
				selectedEntry.ownerId > 0 &&
				!isSyntheticOwner,
		),
	});

	const isOwnerCompleted = Boolean(
		ownerQuery.data && !isIncompleteEmergencyOwner(ownerQuery.data),
	);

	const resolveAndOpenProfileStep = useCallback(async () => {
		if (!selectedEntry) return;
		if (isSyntheticOwner) {
			toast.add({
				title: "ข้อมูลเคสจำลอง (Mock Data)",
				description:
					"เคสจำลองยังไม่เชื่อมเข้าทะเบียนเจ้าของถาวรของ Domain 01 จึงไม่สามารถเปิดแก้ไขทะเบียนจากหน้านี้ได้",
				type: "info",
			});
			return;
		}

		if (ownerQuery.data) {
			if (!isIncompleteEmergencyOwner(ownerQuery.data)) {
				openPetEdit(selectedEntry.petId);
				return;
			}
			openOwnerEdit(selectedEntry.ownerId);
			return;
		}

		if (isResolvingOwnerStep) return;
		setIsResolvingOwnerStep(true);
		try {
			const owner = await queryClient.fetchQuery(
				getOwnerByIdQuery(selectedEntry.ownerId),
			);
			if (!isIncompleteEmergencyOwner(owner)) {
				openPetEdit(selectedEntry.petId);
				return;
			}
		} catch {
			// Fallback to owner edit dialog so its error state and retry UI can handle load failures.
		} finally {
			setIsResolvingOwnerStep(false);
		}

		openOwnerEdit(selectedEntry.ownerId);
	}, [
		isResolvingOwnerStep,
		isSyntheticOwner,
		openOwnerEdit,
		openPetEdit,
		ownerQuery.data,
		queryClient,
		selectedEntry,
	]);

	const handleCompleteProfile = useCallback(() => {
		void resolveAndOpenProfileStep();
	}, [resolveAndOpenProfileStep]);

	return {
		shouldRender,
		petName: selectedEntry?.petName ?? "",
		ownerName: selectedEntry?.ownerName ?? "",
		ownerPhoneLabel: selectedEntry
			? formatPhoneNumber(selectedEntry.ownerPhone)
			: "",
		isOwnerCompleted,
		isPending: isCompletingEmergencyProfile || isResolvingOwnerStep,
		handleCompleteProfile,
	};
}
