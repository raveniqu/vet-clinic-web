import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateQueueEntryInput } from "#/shared/schemas/appointments-old.schema";
import { updateQueueEntryInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useUpdateQueueEntryMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: UpdateQueueEntryInput) =>
			updateQueueEntryInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof updateQueueEntryInStore>
				>;
				return `บันทึกการแก้ไขคิว ${result.queueEntry.queueNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
