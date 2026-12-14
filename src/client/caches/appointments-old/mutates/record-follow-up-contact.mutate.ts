import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RecordFollowUpContactInput } from "#/shared/schemas/appointments-old.schema";
import { recordFollowUpContactInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useRecordFollowUpContactMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: RecordFollowUpContactInput) =>
			recordFollowUpContactInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof recordFollowUpContactInStore>
				>;
				return `บันทึกผลการติดต่อติดตาม ${result.followUp.petName} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
