import { useCallback, useMemo } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useWalkInCaseContext } from "#/client/features/appointments/contexts/queue/walk-in-case.context";
import { useWalkInRegistrationContext } from "#/client/features/appointments/contexts/queue/walk-in-registration.context";
import { mapEmergencyRegistrationToQueueInput } from "#/client/features/appointments/helpers/queue/queue-form-mapper.helper";
import type { EmergencyQueueSubmitPayload } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useQueueActions, useQueueBoardData } from "./use-queues";

export function useWalkInEmergencyModal() {
	const { closeWalkInSheet, openQueueDetail } = useQueueOverlayContext();
	const { emergencyModalOpen, setEmergencyModalOpen, setWalkInSearchQuery } =
		useWalkInCaseContext();
	const { refetchDirectory } = useWalkInRegistrationContext();
	const { vetWorkloads } = useQueueBoardData();
	const { createEmergencyWalkIn } = useQueueActions();

	const vetOptions = useMemo<readonly AppFormSelectOption[]>(
		() => [
			{ value: "UNASSIGNED", label: "ยังไม่ระบุหมอ (เร่งด่วนรอรับคิว)" },
			...vetWorkloads.map((vet) => ({
				value: String(vet.employeeId),
				label: `${vet.shortName} · ${vet.workloadSummary}`,
			})),
		],
		[vetWorkloads],
	);

	const handleQueueSubmit = useCallback(
		async (payload: EmergencyQueueSubmitPayload) => {
			const result = await createEmergencyWalkIn(
				mapEmergencyRegistrationToQueueInput(payload),
			);
			void refetchDirectory();
			setEmergencyModalOpen(false);
			closeWalkInSheet();
			openQueueDetail(result.queueEntry.queueEntryId);
		},
		[
			closeWalkInSheet,
			createEmergencyWalkIn,
			openQueueDetail,
			refetchDirectory,
			setEmergencyModalOpen,
		],
	);

	const handleDuplicatePhoneJumpToWalkIn = useCallback(
		(phoneNumber: string) => {
			setEmergencyModalOpen(false);
			setWalkInSearchQuery(phoneNumber);
			void refetchDirectory();
		},
		[refetchDirectory, setEmergencyModalOpen, setWalkInSearchQuery],
	);

	return {
		open: emergencyModalOpen,
		handleOpenChange: setEmergencyModalOpen,
		vetOptions,
		handleQueueSubmit,
		handleDuplicatePhoneJumpToWalkIn,
	};
}
