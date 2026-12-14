import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateWalkInQueueInput } from "#/shared/schemas/appointments-old.schema";
import { createWalkInQueueEntryInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCreateWalkInQueueMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateWalkInQueueInput) =>
			createWalkInQueueEntryInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof createWalkInQueueEntryInStore>
				>;
				return result.queueEntry.linkedEncounter
					? `ออกคิว ${result.queueEntry.queueNumber} และเปิดเคส ${result.queueEntry.linkedEncounter.encounterNumber} แล้ว`
					: `ออกบัตรคิว ${result.queueEntry.queueNumber} ให้ "${result.queueEntry.petName}" แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
